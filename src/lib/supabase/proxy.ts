import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./types";
import { isAdmin } from "./isAdmin";

/**
 * Refreshes the Supabase session cookie on every request and gates every
 * /admin route behind an admin account (signed in AND on the admin list). Runs in src/proxy.ts (Next.js 16
 * renamed `middleware` to `proxy` — see AGENTS.md).
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Don't hoist this into a module-level singleton — with Fluid compute a
  // shared client can leak session state across requests. Create a fresh
  // one per request instead.
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Do not add code between createServerClient and getClaims() — anything
  // here risks skipping the token refresh and randomly logging users out.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
  const isAuthRoute = request.nextUrl.pathname.startsWith("/admin/login");
  // Supabase's password-recovery redirect lands here with the session token
  // in the URL fragment, which the server never sees — only the client-side
  // Supabase SDK can read and exchange it after the page loads. This route
  // needs to skip the "no session → login" redirect below (like the auth
  // routes do) but, unlike them, must NOT bounce a visitor away once that
  // exchange succeeds and `user` becomes truthy — that's exactly when they
  // need to still be on this page to set their new password.
  const isResetPasswordRoute = request.nextUrl.pathname.startsWith("/admin/reset-password");

  const needsAdmin = isAdminRoute && !isAuthRoute && !isResetPasswordRoute;
  // Only ask the database when the answer changes where the request goes.
  const admin = user && (needsAdmin || isAuthRoute) ? await isAdmin(supabase) : false;

  if (needsAdmin && !admin) {
    return redirectTo(request, supabaseResponse, "/admin/login", user ? "not-admin" : undefined);
  }

  // An admin who is already signed in has no reason to see the login screen.
  // A signed-in account that isn't an admin stays on it (no loop back to
  // /admin), so it can sign in with the admin account instead.
  if (isAuthRoute && admin) {
    return redirectTo(request, supabaseResponse, "/admin");
  }

  return supabaseResponse;
}

/** A redirect that keeps any session cookies the refresh above just set. */
function redirectTo(request: NextRequest, refreshed: NextResponse, pathname: string, error?: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = error ? `?error=${error}` : "";
  const response = NextResponse.redirect(url);
  refreshed.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  return response;
}

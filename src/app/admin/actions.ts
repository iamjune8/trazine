"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/supabase/isAdmin";
import type { LoginErrorCode } from "./login/messages";

/**
 * Back to the login page with a fixed message code. The page shows its own
 * text for each code, so a link can't put words on the page.
 */
function fail(code: LoginErrorCode): never {
  redirect(`/admin/login?error=${code}`);
}

/**
 * There is no sign-up: admin accounts are added in Supabase (Authentication
 * → Users) and put on public.admin_users. Signing in only works for those.
 */
export async function logIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  let outcome: "ok" | LoginErrorCode = "ok";
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("[admin/login] signInWithPassword error:", error.status, error.message);
      outcome = "credentials";
    } else if (!(await isAdmin(supabase))) {
      // A real account, but not an admin: don't leave it signed in.
      await supabase.auth.signOut();
      outcome = "not-admin";
    }
  } catch (err) {
    console.error("[admin/login] sign-in threw:", err);
    outcome = "server";
  }

  if (outcome !== "ok") fail(outcome);
  redirect("/admin");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

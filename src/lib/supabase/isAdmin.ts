import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

/**
 * Whether the signed-in account is on the admin list (public.admin_users,
 * see supabase/migrations/20261220_admin_only_access.sql). Being signed in
 * is not enough: the database rules and the admin pages both require this.
 * Any error counts as "no", so a fault never opens the admin.
 */
export async function isAdmin(supabase: SupabaseClient<Database>): Promise<boolean> {
  const { data, error } = await supabase.rpc("is_admin");
  if (error) {
    console.error("[admin] is_admin check failed", error.code, error.message);
    return false;
  }
  return data === true;
}

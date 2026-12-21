import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/supabase/isAdmin";
import { getRealtimeActiveUsers } from "@/lib/analytics/ga4";

/**
 * Polled by the live-users badge on /admin/analytics. The proxy (src/proxy.ts)
 * only gates /admin page routes, not /api — this route checks for an admin
 * itself so realtime traffic numbers can't be read by anyone else.
 */
export async function GET() {
  const supabase = await createClient();

  if (!(await isAdmin(supabase))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const activeUsers = await getRealtimeActiveUsers();
  return NextResponse.json({ activeUsers });
}

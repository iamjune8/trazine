"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { fail, runAdminAction, type AdminFormState } from "@/lib/admin/formState";

const VALID_STATUSES = new Set(["new", "contacted", "won", "lost"]);

export async function updateLead(id: string, _state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const status = String(formData.get("status") ?? "");
    const notes = String(formData.get("notes") ?? "");

    if (!VALID_STATUSES.has(status)) {
      fail("Invalid status.");
    }

    const supabase = await createClient();
    const { error } = await supabase.from("leads").update({ status, notes }).eq("id", id);

    if (error) {
      fail(error.message);
    }

    revalidatePath("/admin/leads");
    revalidatePath(`/admin/leads/${id}`);
  });
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fail, runAdminAction, type AdminFormState } from "@/lib/admin/formState";

function revalidateFaqs() {
  revalidatePath("/admin/faqs");
  revalidatePath("/"); // FAQ section appears on the homepage
  revalidatePath("/services"); // and on /services
  revalidatePath("/contact"); // and on /contact
}

export async function createFaq(_state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const question = String(formData.get("question") ?? "").trim();
    const answer = String(formData.get("answer") ?? "").trim();
    const displayOrder = Number(formData.get("display_order") ?? 0);

    if (!question || !answer) fail("Question and answer are both required.");

    const supabase = await createClient();
    const { error } = await supabase
      .from("faqs")
      .insert({ question, answer, display_order: displayOrder });

    if (error) fail(error.message);

    revalidateFaqs();
    redirect("/admin/faqs");
  });
}

export async function updateFaq(id: string, _state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const question = String(formData.get("question") ?? "").trim();
    const answer = String(formData.get("answer") ?? "").trim();
    const displayOrder = Number(formData.get("display_order") ?? 0);

    if (!question || !answer) fail("Question and answer are both required.");

    const supabase = await createClient();
    const { error } = await supabase
      .from("faqs")
      .update({ question, answer, display_order: displayOrder, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) fail(error.message);

    revalidateFaqs();
    redirect("/admin/faqs");
  });
}

export async function deleteFaq(id: string): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const supabase = await createClient();
    const { error } = await supabase.from("faqs").delete().eq("id", id);

    if (error) fail(error.message);

    revalidateFaqs();
    redirect("/admin/faqs");
  });
}

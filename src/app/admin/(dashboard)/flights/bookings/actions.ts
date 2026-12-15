"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requestOrigin } from "@/lib/requestOrigin";
import { ticketFromRows, type FlightTicket } from "@/lib/flights/booking/ticket";
import { sendTicketEmail, type EmailOutcome } from "@/lib/flights/booking/emails";
import { PAYMENT_METHODS, bookingErrorCode } from "./messages";

/**
 * Admin actions on one flight booking. Like the other admin actions these
 * skip revalidatePath (Hostinger timeouts); every page here is dynamic.
 * Results go back in the URL (?saved=… / ?error=…) for the page to show.
 */

type Supabase = Awaited<ReturnType<typeof createClient>>;

async function signedIn(): Promise<Supabase> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  return supabase;
}

function back(id: string, params: Record<string, string>): never {
  redirect(`/admin/flights/bookings/${id}?${new URLSearchParams(params).toString()}`);
}

async function loadTicket(
  supabase: Supabase,
  id: string,
): Promise<{ ticket: FlightTicket; email: string; token: string } | null> {
  const { data: booking } = await supabase.from("flight_bookings").select("*").eq("id", id).maybeSingle();
  if (!booking) return null;

  const fareIds = [booking.outbound_fare_id, booking.return_fare_id].filter((v): v is string => v !== null);
  const [{ data: passengers }, { data: fares }] = await Promise.all([
    supabase.from("flight_booking_passengers").select("*").eq("booking_id", id),
    supabase.from("flight_fares").select("*").in("id", fareIds),
  ]);

  return {
    ticket: ticketFromRows(booking, passengers ?? [], fares ?? []),
    email: booking.contact_email,
    token: booking.ticket_token,
  };
}

async function emailTicket(supabase: Supabase, id: string, reason: "issued" | "updated"): Promise<EmailOutcome> {
  const loaded = await loadTicket(supabase, id);
  if (!loaded || loaded.ticket.status !== "confirmed") return "failed";
  const origin = await requestOrigin();
  return sendTicketEmail({
    ticket: loaded.ticket,
    contactEmail: loaded.email,
    ticketUrl: `${origin}/ticket/${loaded.token}`,
    reason,
  });
}

const paymentSchema = z.object({
  amount: z.coerce.number().int().min(1).max(10_000_000),
  method: z.enum(PAYMENT_METHODS),
  reference: z.string().trim().max(80),
});

/** Payment received: takes the seats off the flight(s) and issues the ticket. */
export async function confirmFlightBooking(id: string, formData: FormData) {
  const supabase = await signedIn();
  const parsed = paymentSchema.safeParse({
    amount: formData.get("amount"),
    method: formData.get("method"),
    reference: formData.get("reference") ?? "",
  });
  if (!parsed.success) back(id, { error: "payment" });

  // The ticket's main job is to show the airline PNR: don't issue one without it.
  const { data: booking } = await supabase
    .from("flight_bookings")
    .select("outbound_fare_id, return_fare_id")
    .eq("id", id)
    .maybeSingle();
  if (!booking) back(id, { error: "missing" });
  const fareIds = [booking.outbound_fare_id, booking.return_fare_id].filter((v): v is string => v !== null);
  const { data: fares } = await supabase.from("flight_fares").select("id, pnr").in("id", fareIds);
  if (!fares || fares.length !== fareIds.length || fares.some((fare) => !fare.pnr)) back(id, { error: "pnr-missing" });

  const { error } = await supabase.rpc("confirm_flight_booking", {
    p_booking_id: id,
    p_amount_paid_inr: parsed.data.amount,
    p_payment_method: parsed.data.method,
    p_payment_reference: parsed.data.reference,
  });
  if (error) back(id, { error: bookingErrorCode(error.message) });

  const outcome = await emailTicket(supabase, id, "issued");
  back(id, { saved: "paid", email: outcome });
}

/** Cancel; a confirmed booking can put its seats back on sale. */
export async function cancelFlightBooking(id: string, formData: FormData) {
  const supabase = await signedIn();
  const { error } = await supabase.rpc("cancel_flight_booking", {
    p_booking_id: id,
    p_return_seats: formData.get("return_seats") === "on",
  });
  if (error) back(id, { error: bookingErrorCode(error.message) });
  back(id, { saved: "cancelled" });
}

const ticketNumberSchema = z
  .string()
  .transform((value) => value.trim().toUpperCase().replace(/\s+/g, ""))
  .pipe(z.string().regex(/^[0-9A-Z-]{0,20}$/));

/** E-ticket numbers from the airline, one per passenger per flight. */
export async function saveTicketNumbers(id: string, formData: FormData) {
  const supabase = await signedIn();
  const loaded = await loadTicket(supabase, id);
  if (!loaded) back(id, { error: "missing" });

  const { data: passengers } = await supabase
    .from("flight_booking_passengers")
    .select("id")
    .eq("booking_id", id)
    .order("position");
  const legs = loaded.ticket.legs.length;

  const updates = (passengers ?? []).map((passenger) => {
    const numbers = Array.from({ length: legs }, (_, leg) =>
      ticketNumberSchema.safeParse(String(formData.get(`ticket-${passenger.id}-${leg}`) ?? "")),
    );
    return { id: passenger.id, numbers };
  });
  if (updates.some((update) => update.numbers.some((n) => !n.success))) back(id, { error: "ticket-format" });

  const results = await Promise.all(
    updates.map((update) =>
      supabase
        .from("flight_booking_passengers")
        .update({ ticket_numbers: update.numbers.map((n) => (n.success ? n.data : "")) })
        .eq("id", update.id),
    ),
  );
  if (results.some((result) => result.error)) back(id, { error: "save" });

  const outcome: EmailOutcome | "skipped" =
    formData.get("send_email") === "on" ? await emailTicket(supabase, id, "updated") : "skipped";
  back(id, { saved: "tickets", email: outcome });
}

/** Email the ticket link again (e.g. the traveller lost it). */
export async function resendFlightTicket(id: string) {
  const supabase = await signedIn();
  const outcome = await emailTicket(supabase, id, "issued");
  back(id, { saved: "resent", email: outcome });
}

export async function saveBookingNotes(id: string, formData: FormData) {
  const supabase = await signedIn();
  const notes = z.string().trim().max(2000).safeParse(formData.get("team_notes") ?? "");
  if (!notes.success) back(id, { error: "notes" });

  const { error } = await supabase
    .from("flight_bookings")
    .update({ team_notes: notes.data, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) back(id, { error: "save" });
  back(id, { saved: "notes" });
}

/**
 * Permanently remove a cancelled booking and its passengers' passport
 * details (spam, tests, or once the trip is long over).
 */
export async function deleteFlightBooking(id: string) {
  const supabase = await signedIn();
  const { data: booking } = await supabase.from("flight_bookings").select("status").eq("id", id).maybeSingle();
  if (!booking) redirect("/admin/flights/bookings?status=cancelled");
  if (booking.status !== "cancelled") back(id, { error: "not-cancelled" });

  const { error } = await supabase.from("flight_bookings").delete().eq("id", id).eq("status", "cancelled");
  if (error) back(id, { error: "save" });
  redirect("/admin/flights/bookings?status=cancelled");
}

"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { CABINS } from "@/lib/flights/types";
import { isISODate } from "@/lib/flights/dates";
import { airlineCodeOf, normalizeFlightNumber } from "@/lib/flights/flightNumber";
import { labelsToNumbers } from "./fareLabels";
import { fail, runAdminAction, type AdminFormState } from "@/lib/admin/formState";

/**
 * Admin writes for flight fares. Like the other admin sections, nothing is
 * revalidated on save (Hostinger's proxy times out on it); /flights renders
 * on every request, so a change shows there straight away anyway.
 */

const code = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, "Use a 3-letter airport code, e.g. BOM.");
const time = z.string().regex(/^\d{2}:\d{2}$/, "Use a time like 21:05.");
const wholeNumber = (min: number, max: number, message: string) =>
  z.coerce.number().int().min(min, message).max(max, message);

const fareSchema = z
  .object({
    airline_name: z.string().trim().min(2, "Add the airline.").max(60),
    airline_code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^([A-Z0-9]{2})?$/, "Airline code is 2 characters, e.g. 6E, or blank."),
    flight_number: z
      .string()
      .trim()
      .min(2, "Add the flight number.")
      .max(40)
      .transform((value, ctx) => {
        const normalized = normalizeFlightNumber(value);
        if (!normalized) {
          ctx.addIssue({
            code: "custom",
            message: "Use a flight number like 6E 1441 (or AI 2651, AI 6543 for a connection).",
          });
          return z.NEVER;
        }
        return normalized;
      }),
    origin_code: code,
    origin_city: z.string().trim().min(2, "Add the departure city.").max(60),
    destination_code: code,
    destination_city: z.string().trim().min(2, "Add the arrival city.").max(60),
    depart_date: z.string().refine(isISODate, "Pick a departure date."),
    depart_time: time,
    arrive_time: time,
    arrive_day_offset: wholeNumber(0, 2, "Arrival day must be 0, +1 or +2."),
    duration_hours: wholeNumber(0, 47, "Hours must be 0–47."),
    duration_mins: wholeNumber(0, 59, "Minutes must be 0–59."),
    stops: wholeNumber(0, 3, "Stops must be 0–3."),
    via: z.string().trim().max(60),
    cabin: z.enum(CABINS),
    fare_label: z.string().trim().max(40),
    fare_inr: wholeNumber(1, 10_000_000, "Fare must be a positive amount."),
    market_fare_inr: z
      .union([z.literal(""), z.coerce.number().int().positive()])
      .transform((value) => (value === "" ? null : value)),
    seats_available: wholeNumber(0, 500, "Seats must be 0–500."),
    pnr: z
      .string()
      .transform((value) => value.replace(/\s+/g, "").toUpperCase())
      .pipe(z.string().regex(/^[A-Z0-9]{0,10}$/, "PNR is letters and numbers only, up to 10.")),
    baggage: z.string().trim().max(80),
    notes: z.string().trim().max(300),
  })
  .refine((v) => v.origin_code !== v.destination_code, {
    message: "From and To can't be the same airport.",
  })
  .refine((v) => v.market_fare_inr === null || v.market_fare_inr >= v.fare_inr, {
    message: "The usual fare must be higher than the offer fare.",
  })
  .refine((v) => v.duration_hours * 60 + v.duration_mins >= 20, {
    message: "Add the flight duration.",
  });

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "");
}

function readFare(formData: FormData) {
  const { arriveDayOffset, stops } = labelsToNumbers(formData);
  const parsed = fareSchema.safeParse({
    airline_name: text(formData, "airline_name"),
    airline_code: text(formData, "airline_code"),
    flight_number: text(formData, "flight_number"),
    origin_code: text(formData, "origin_code"),
    origin_city: text(formData, "origin_city"),
    destination_code: text(formData, "destination_code"),
    destination_city: text(formData, "destination_city"),
    depart_date: text(formData, "depart_date"),
    depart_time: text(formData, "depart_time"),
    arrive_time: text(formData, "arrive_time"),
    arrive_day_offset: arriveDayOffset,
    duration_hours: text(formData, "duration_hours") || "0",
    duration_mins: text(formData, "duration_mins") || "0",
    stops,
    via: text(formData, "via"),
    cabin: text(formData, "cabin") || "Economy",
    fare_label: text(formData, "fare_label"),
    fare_inr: text(formData, "fare_inr"),
    market_fare_inr: text(formData, "market_fare_inr").trim(),
    seats_available: text(formData, "seats_available") || "0",
    pnr: text(formData, "pnr"),
    baggage: text(formData, "baggage"),
    notes: text(formData, "notes"),
  });

  if (!parsed.success) {
    fail(parsed.error.issues[0]?.message ?? "Check the flight details.");
  }

  const { duration_hours, duration_mins, ...fare } = parsed.data;
  return {
    ...fare,
    airline_code: fare.airline_code || airlineCodeOf(fare.flight_number),
    fare_label: fare.fare_label || "Special fare",
    duration_minutes: duration_hours * 60 + duration_mins,
    refundable: formData.get("refundable") === "on",
    active: formData.get("active") === "on",
  };
}

export async function createFlightFare(_state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const fare = readFare(formData);
    const supabase = await createClient();
    const { data, error } = await supabase.from("flight_fares").insert(fare).select("id").single();

    if (error) fail(`Couldn't save the flight: ${error.message}`);
    redirect(`/admin/flights/${data.id}?saved=1`);
  });
}

export async function updateFlightFare(id: string, _state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const fare = readFare(formData);
    const supabase = await createClient();
    const { error } = await supabase
      .from("flight_fares")
      .update({ ...fare, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) fail(`Couldn't save the flight: ${error.message}`);
    redirect(`/admin/flights/${id}?saved=1`);
  });
}

export async function deleteFlightFare(id: string): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const supabase = await createClient();
    const { error } = await supabase.from("flight_fares").delete().eq("id", id);

    if (error?.code === "23503") {
      fail("This flight has bookings, so it can't be deleted. Untick “Show on the website” and save instead.");
    }
    if (error) fail(`Couldn't delete the flight: ${error.message}`);
    redirect("/admin/flights");
  });
}

/** Quick seat change from the list, e.g. after confirming a booking. */
export async function updateFlightSeats(id: string, _state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const seats = z.coerce.number().int().min(0).max(500).safeParse(formData.get("seats_available"));
    if (!seats.success) fail("Seats must be a number from 0 to 500.");

    const supabase = await createClient();
    const { error } = await supabase
      .from("flight_fares")
      .update({ seats_available: seats.data, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) fail(`Couldn't update seats: ${error.message}`);
    redirect("/admin/flights?saved=1");
  });
}

/**
 * Same flight, fare and seats on another date: the usual way a series is
 * loaded. The PNR isn't copied, since each date sits on its own PNR.
 */
export async function copyFlightFareToDate(id: string, _state: AdminFormState, formData: FormData): Promise<AdminFormState> {
  return runAdminAction(async () => {
    const date = String(formData.get("copy_date") ?? "");
    if (!isISODate(date)) fail("Pick the date to copy this flight to.");

    const supabase = await createClient();
    const { data: source, error: readError } = await supabase
      .from("flight_fares")
      .select("*")
      .eq("id", id)
      .single();
    if (readError || !source) fail("Couldn't find the flight to copy.");

    // Undefined keys are dropped from the request, so the copy gets its own
    // id and timestamps.
    const { data, error } = await supabase
      .from("flight_fares")
      .insert({ ...source, id: undefined, created_at: undefined, updated_at: undefined, depart_date: date, pnr: "" })
      .select("id")
      .single();

    if (error) fail(`Couldn't copy the flight: ${error.message}`);
    redirect(`/admin/flights/${data.id}?saved=1`);
  });
}

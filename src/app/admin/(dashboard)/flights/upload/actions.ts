"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import { allAirports } from "@/data/searchOptions";
import { EXTRA_AIRPORT_CITIES } from "@/lib/flights/airportZones";
import { todayIndiaISO } from "@/lib/flights/dates";
import { UPLOAD_FIELDS } from "@/lib/flights/upload/columns";
import { checkRow } from "@/lib/flights/upload/parseRow";
import { planUpload, type PlannedRow } from "@/lib/flights/upload/plan";
import { countKinds, toView, type ImportResult, type PreviewResult } from "@/lib/flights/upload/view";

/**
 * The Excel seat upload. The browser reads the file and sends its rows as
 * text; everything is checked and matched again here, and "Save" plans the
 * rows afresh rather than trusting the preview, so seats changed in the
 * meantime aren't overwritten with stale numbers.
 */

type FareRow = Database["public"]["Tables"]["flight_fares"]["Row"];
type Supabase = Awaited<ReturnType<typeof createClient>>;

const rowsSchema = z
  .array(
    z.object({
      row: z.number().int().min(1).max(100_000),
      values: z.partialRecord(z.enum(UPLOAD_FIELDS), z.string().max(400)),
    }),
  )
  .min(1, "The sheet has no rows of seats.")
  .max(1000, "Upload up to 1,000 rows at a time.");

function cityOf(code: string): string | null {
  return allAirports.find((airport) => airport.code === code)?.city ?? EXTRA_AIRPORT_CITIES[code] ?? null;
}

function databaseError(message: string): string {
  return /flight_fares/.test(message) && /find|exist/i.test(message)
    ? "The flight fares table isn't set up yet. Run supabase/migrations/20261215_flight_fares.sql in the Supabase SQL editor first."
    : `Couldn't reach the database: ${message}`;
}

/** Saved fares for these flight numbers, all dates, so new dates can copy their details. */
async function loadSaved(supabase: Supabase, flights: readonly string[]): Promise<FareRow[]> {
  const chunks = Array.from({ length: Math.ceil(flights.length / 100) }, (_, i) => flights.slice(i * 100, i * 100 + 100));
  const results = await Promise.all(
    chunks.map((chunk) => supabase.from("flight_fares").select("*").in("flight_number", chunk).limit(5000)),
  );
  const failed = results.find((result) => result.error);
  if (failed?.error) throw new Error(databaseError(failed.error.message));
  return results.flatMap((result) => result.data ?? []);
}

type Plan = { ok: true; planned: PlannedRow[]; saved: FareRow[]; supabase: Supabase } | { ok: false; error: string };

async function buildPlan(input: unknown): Promise<Plan> {
  const parsed = rowsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "That sheet couldn't be read." };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "Your admin session has ended. Sign in again, then upload the file." };

  const today = todayIndiaISO();
  const checks = parsed.data.map((row) => checkRow(row, today));
  const flights = [...new Set(checks.flatMap((check) => (check.ok ? [check.row.flight] : [])))];

  try {
    const saved = await loadSaved(supabase, flights);
    return { ok: true, planned: planUpload(checks, saved, { cityOf }), saved, supabase };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Couldn't check the saved flights." };
  }
}

export async function previewSeatUpload(rows: unknown): Promise<PreviewResult> {
  const plan = await buildPlan(rows);
  if (!plan.ok) return plan;
  return { ok: true, rows: plan.planned.map(toView), counts: countKinds(plan.planned) };
}

export async function importSeatUpload(rows: unknown): Promise<ImportResult> {
  const plan = await buildPlan(rows);
  if (!plan.ok) return plan;

  const now = new Date().toISOString();
  const savedById = new Map(plan.saved.map((fare) => [fare.id, fare]));
  const updates = plan.planned.flatMap((p) => {
    const fare = p.kind === "update" ? savedById.get(p.fareId) : undefined;
    return p.kind === "update" && fare ? [{ ...fare, ...p.patch, updated_at: now }] : [];
  });
  const inserts = plan.planned.flatMap((p) => (p.kind === "create" ? [p.insert] : []));

  if (updates.length > 0) {
    const { error } = await plan.supabase.from("flight_fares").upsert(updates, { onConflict: "id" });
    if (error) return { ok: false, error: `Nothing was saved: ${error.message}` };
  }
  if (inserts.length > 0) {
    const { error } = await plan.supabase.from("flight_fares").insert(inserts);
    if (error) {
      return {
        ok: false,
        error: `Seat updates were saved, but the new flights weren't: ${error.message}`,
      };
    }
  }
  return { ok: true, counts: countKinds(plan.planned) };
}

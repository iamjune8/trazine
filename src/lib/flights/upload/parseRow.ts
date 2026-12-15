import type { Cabin } from "../types";
import { normalizeFlightNumber } from "../flightNumber";
import { formatShortDate } from "../dates";
import type { RawRow, UploadField } from "./columns";
import {
  looksLikeMangledNumber,
  parseAirportCode,
  parseArrivalDay,
  parseCabin,
  parseDate,
  parseDuration,
  parseMoney,
  parsePnr,
  parseSector,
  parseStops,
  parseTime,
  parseWhole,
  parseYesNo,
} from "./values";

/** One sheet row, read and checked. Only date, flight, PNR and seats are always there. */
export type ParsedRow = {
  readonly row: number;
  readonly date: string;
  readonly flight: string;
  readonly pnr: string;
  readonly seats: number;
  readonly from?: string;
  readonly to?: string;
  readonly fromCity?: string;
  readonly toCity?: string;
  readonly departs?: string;
  readonly arrives?: string;
  readonly arrivalDay?: number;
  readonly durationMinutes?: number;
  readonly airline?: string;
  readonly fare?: number;
  readonly usualFare?: number;
  readonly stops?: number;
  readonly via?: string;
  readonly cabin?: Cabin;
  readonly refundable?: boolean;
  readonly baggage?: string;
  readonly fareLabel?: string;
  readonly notes?: string;
  readonly active?: boolean;
};

export type RowCheck =
  | { readonly ok: true; readonly row: ParsedRow }
  | { readonly ok: false; readonly row: number; readonly label: string; readonly errors: readonly string[] };

type Reader<T> = (text: string) => T | null;

/** Reads an optional cell; a cell that's filled in but unreadable is an error. */
function optional<T>(
  values: RawRow["values"],
  field: UploadField,
  read: Reader<T>,
  problem: string,
  errors: string[],
): T | undefined {
  const text = values[field];
  if (text === undefined) return undefined;
  const value = read(text);
  if (value === null) {
    errors.push(`${problem} ("${text}")`);
    return undefined;
  }
  return value;
}

const textUpTo = (max: number): Reader<string> => (text) => (text.length <= max ? text : null);

export function checkRow(raw: RawRow, todayISO: string): RowCheck {
  const v = raw.values;
  const errors: string[] = [];

  const date = v.date ? parseDate(v.date, todayISO) : null;
  if (!v.date) errors.push("Date is missing.");
  else if (!date) errors.push(`Can't read the date "${v.date}". Use 29/12/2026 or 29-Dec-2026.`);
  else if (date < todayISO) errors.push(`${formatShortDate(date)} has already passed.`);

  const flight = v.flight ? normalizeFlightNumber(v.flight) : null;
  if (!v.flight) errors.push("Flight No is missing.");
  else if (!flight) errors.push(`Can't read the flight number "${v.flight}". Use 6E 1441.`);

  const pnr = v.pnr ? parsePnr(v.pnr) : null;
  if (!v.pnr) errors.push("PNR is missing.");
  else if (!pnr && looksLikeMangledNumber(v.pnr)) {
    errors.push(`Excel turned the PNR into a number (${v.pnr}). Format the PNR column as Text and type it again.`);
  } else if (!pnr) errors.push(`PNR "${v.pnr}" should be 4–10 letters and numbers.`);

  const seats = v.seats ? parseWhole(v.seats) : null;
  if (!v.seats) errors.push("Seats is missing.");
  else if (seats === null || seats > 500) errors.push(`Seats must be a number from 0 to 500 ("${v.seats}").`);

  const sector = optional(v, "sector", parseSector, "Can't read the sector; use BOM-DXB", errors);
  const from = optional(v, "from", parseAirportCode, "From must be a 3-letter airport code", errors) ?? sector?.[0];
  const to = optional(v, "to", parseAirportCode, "To must be a 3-letter airport code", errors) ?? sector?.[1];
  if (from && to && from === to) errors.push("From and To are the same airport.");

  const arrivalDate =
    v.arrivalDate !== undefined
      ? optional(v, "arrivalDate", (t) => parseDate(t, todayISO), "Can't read the arrival date", errors)
      : undefined;
  const dayGap =
    arrivalDate && date ? Math.round((Date.parse(arrivalDate) - Date.parse(date)) / 86_400_000) : undefined;
  if (dayGap !== undefined && (dayGap < 0 || dayGap > 2)) errors.push("Arrival date must be 0–2 days after the date.");

  const fare = optional(v, "fare", parseMoney, "Can't read the fare", errors);
  const usualFare = optional(v, "usualFare", parseMoney, "Can't read the usual fare", errors);
  if (fare !== undefined && fare < 1) errors.push("Fare must be more than 0.");
  if (fare !== undefined && usualFare !== undefined && usualFare < fare) {
    errors.push("Usual fare is lower than the fare.");
  }

  const parsed = {
    fromCity: optional(v, "fromCity", textUpTo(60), "From city is too long", errors),
    toCity: optional(v, "toCity", textUpTo(60), "To city is too long", errors),
    departs: optional(v, "departs", parseTime, "Can't read the departure time; use 21:05", errors),
    arrives: optional(v, "arrives", parseTime, "Can't read the arrival time; use 22:55", errors),
    arrivalDay:
      optional(v, "arrivalDay", parseArrivalDay, "Arrival day should be +1, +2 or blank", errors) ??
      (dayGap !== undefined && dayGap >= 0 && dayGap <= 2 ? dayGap : undefined),
    durationMinutes: optional(v, "duration", parseDuration, "Can't read the duration; use 3h 20m", errors),
    airline: optional(v, "airline", (t) => (t.length >= 2 && t.length <= 60 ? t : null), "Airline name should be 2–60 characters", errors),
    stops: optional(v, "stops", parseStops, "Stops should be 0–3 or Non-stop", errors),
    via: optional(v, "via", textUpTo(60), "Via is too long", errors),
    cabin: optional(v, "cabin", parseCabin, "Cabin should be Economy, Premium economy, Business or First", errors),
    refundable: optional(v, "refundable", parseYesNo, "Refundable should be Yes or No", errors),
    baggage: optional(v, "baggage", textUpTo(80), "Baggage is too long (80 characters max)", errors),
    fareLabel: optional(v, "fareLabel", textUpTo(40), "Fare name is too long (40 characters max)", errors),
    notes: optional(v, "notes", textUpTo(300), "Notes are too long (300 characters max)", errors),
    active: optional(v, "active", parseYesNo, "Show on website should be Yes or No", errors),
  };

  if (errors.length > 0 || !date || !flight || !pnr || seats === null) {
    const label = [flight ?? v.flight, date ? formatShortDate(date) : v.date].filter(Boolean).join(" · ");
    return { ok: false, row: raw.row, label: label || `Row ${raw.row}`, errors };
  }

  return {
    ok: true,
    row: { row: raw.row, date, flight, pnr, seats, from, to, fare, usualFare, ...parsed },
  };
}

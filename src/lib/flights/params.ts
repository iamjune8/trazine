import { z } from "zod";
import { CABINS } from "./types";
import { isISODate } from "./dates";

/**
 * The /flights URL is the search form: ?from=BOM&to=DXB&date=2026-12-15
 * &return=2026-12-20&adults=1&children=0&cabin=Economy. Everything is
 * validated here, so a hand-edited or stale link degrades to "no search"
 * instead of an error page.
 */

const code = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/);
const isoDate = z.string().refine(isISODate);

const searchSchema = z
  .object({
    from: code,
    to: code,
    date: isoDate,
    return: isoDate.optional(),
    adults: z.coerce.number().int().min(1).max(9).default(1),
    children: z.coerce.number().int().min(0).max(8).default(0),
    cabin: z.enum(CABINS).default("Economy"),
  })
  .refine((value) => value.from !== value.to, { path: ["to"] })
  .refine((value) => !value.return || value.return >= value.date, { path: ["return"] });

export type FlightSearch = z.infer<typeof searchSchema>;

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseFlightSearch(raw: RawParams): FlightSearch | null {
  const candidate = {
    from: first(raw.from),
    to: first(raw.to),
    date: first(raw.date),
    return: first(raw.return) || undefined,
    adults: first(raw.adults),
    children: first(raw.children),
    cabin: first(raw.cabin),
  };
  const result = searchSchema.safeParse(candidate);
  return result.success ? result.data : null;
}

/** Seats one booking needs (infants on lap aren't offered here). */
export function seatsNeeded(search: Pick<FlightSearch, "adults" | "children">): number {
  return search.adults + search.children;
}

export function flightSearchHref(search: {
  from: string;
  to: string;
  date: string;
  return?: string;
  adults?: number;
  children?: number;
  cabin?: string;
}): string {
  const params = new URLSearchParams({
    from: search.from,
    to: search.to,
    date: search.date,
    ...(search.return ? { return: search.return } : {}),
    adults: String(search.adults ?? 1),
    children: String(search.children ?? 0),
    cabin: search.cabin ?? "Economy",
  });
  return `/flights?${params.toString()}`;
}

/**
 * The booking page URL: /flights/book?out=<fare id>&ret=<fare id>&adults=1&children=0.
 * Fare ids are public (they are in the search results already).
 */
const bookingSchema = z
  .object({
    out: z.uuid(),
    ret: z.uuid().optional(),
    adults: z.coerce.number().int().min(1).max(9).default(1),
    children: z.coerce.number().int().min(0).max(8).default(0),
  })
  .refine((value) => value.adults + value.children <= 9)
  .refine((value) => value.out !== value.ret);

export type FlightBookingParams = z.infer<typeof bookingSchema>;

export function parseFlightBooking(raw: RawParams): FlightBookingParams | null {
  const result = bookingSchema.safeParse({
    out: first(raw.out),
    ret: first(raw.ret) || undefined,
    adults: first(raw.adults),
    children: first(raw.children),
  });
  return result.success ? result.data : null;
}

export function flightBookingHref(booking: {
  outboundFareId: string;
  returnFareId?: string | null;
  adults: number;
  children: number;
}): string {
  const params = new URLSearchParams({
    out: booking.outboundFareId,
    ...(booking.returnFareId ? { ret: booking.returnFareId } : {}),
    adults: String(booking.adults),
    children: String(booking.children),
  });
  return `/flights/book?${params.toString()}`;
}

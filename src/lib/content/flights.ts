import { createPublicClient } from "@/lib/supabase/public";
import type { Database } from "@/lib/supabase/types";
import type { DateFare, FlightFare, LiveRoute } from "@/lib/flights/types";
import { addDaysISO, todayIndiaISO } from "@/lib/flights/dates";
/**
 * Read side of the flight fares the agency loads in /admin/flights.
 *
 * Every query here runs as the anonymous visitor, so the RLS policy on
 * flight_fares already limits rows to ones that are switched on, have seats
 * and haven't departed. The filters below repeat that rule on purpose: it
 * keeps the pages correct even before the policy is in place.
 */

type FareRow = Database["public"]["Tables"]["flight_fares"]["Row"];

/**
 * Every column a visitor may read. The database refuses `*` and `pnr` to
 * visitors (PNRs are for the team only), so public queries name them.
 */
const PUBLIC_FARE_COLUMNS =
  "id, airline_name, airline_code, flight_number, origin_code, origin_city, destination_code, destination_city, depart_date, depart_time, arrive_time, arrive_day_offset, duration_minutes, stops, via, cabin, fare_label, fare_inr, market_fare_inr, seats_available, refundable, baggage, notes";

type PublicFareRow = Omit<FareRow, "pnr" | "active" | "created_at" | "updated_at">;

function mapRow(row: PublicFareRow): FlightFare {
  return {
    id: row.id,
    airlineName: row.airline_name,
    airlineCode: row.airline_code,
    flightNumber: row.flight_number,
    originCode: row.origin_code,
    originCity: row.origin_city,
    destinationCode: row.destination_code,
    destinationCity: row.destination_city,
    departDate: row.depart_date,
    departTime: row.depart_time.slice(0, 5),
    arriveTime: row.arrive_time.slice(0, 5),
    arriveDayOffset: row.arrive_day_offset,
    durationMinutes: row.duration_minutes,
    stops: row.stops,
    via: row.via,
    cabin: row.cabin,
    fareLabel: row.fare_label,
    fareInr: row.fare_inr,
    marketFareInr: row.market_fare_inr,
    seatsAvailable: row.seats_available,
    refundable: row.refundable,
    baggage: row.baggage,
    notes: row.notes,
  };
}

/** The same rule the RLS policy applies: switched on, seats left, not departed. */
function today(): string {
  return todayIndiaISO();
}

/** Flights on one route and date with at least `seats` seats left, cheapest first. */
export async function searchFlightFares(params: {
  from: string;
  to: string;
  date: string;
  seats: number;
}): Promise<FlightFare[]> {
  const { data, error } = await createPublicClient()
    .from("flight_fares")
    .select(PUBLIC_FARE_COLUMNS)
    .eq("active", true)
    .gte("depart_date", today())
    .eq("origin_code", params.from)
    .eq("destination_code", params.to)
    .eq("depart_date", params.date)
    .gte("seats_available", params.seats)
    .order("fare_inr", { ascending: true });

  if (error) {
    console.error("[flights] search failed", error.message);
    return [];
  }
  return (data ?? []).map(mapRow);
}

/** Cheapest fare per day within `span` days either side of `date`. */
export async function getDateFares(params: {
  from: string;
  to: string;
  date: string;
  seats: number;
  span?: number;
}): Promise<DateFare[]> {
  const span = params.span ?? 3;
  const { data, error } = await createPublicClient()
    .from("flight_fares")
    .select("depart_date, fare_inr")
    .eq("active", true)
    .gte("depart_date", today())
    .eq("origin_code", params.from)
    .eq("destination_code", params.to)
    .gte("seats_available", params.seats)
    .gte("depart_date", addDaysISO(params.date, -span))
    .lte("depart_date", addDaysISO(params.date, span));

  if (error) {
    console.error("[flights] date strip failed", error.message);
    return [];
  }

  const lowest = (data ?? []).reduce<Record<string, number>>((acc, row) => {
    const current = acc[row.depart_date];
    return current === undefined || row.fare_inr < current
      ? { ...acc, [row.depart_date]: row.fare_inr }
      : acc;
  }, {});

  return Object.entries(lowest)
    .map(([date, lowestFareInr]) => ({ date, lowestFareInr }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Every route that has seats on any future date, cheapest route first. */
export async function getLiveRoutes(limit = 500): Promise<LiveRoute[]> {
  const { data, error } = await createPublicClient()
    .from("flight_fares")
    .select("origin_code, origin_city, destination_code, destination_city, depart_date, fare_inr")
    .eq("active", true)
    .gt("seats_available", 0)
    .gte("depart_date", today())
    .order("depart_date", { ascending: true })
    .limit(limit);

  if (error) {
    console.error("[flights] routes failed", error.message);
    return [];
  }

  // Rows arrive in date order, so each group's first row is its next date.
  const groups = (data ?? []).reduce<Record<string, NonNullable<typeof data>>>((acc, row) => {
    const key = `${row.origin_code}-${row.destination_code}`;
    return { ...acc, [key]: [...(acc[key] ?? []), row] };
  }, {});

  return Object.values(groups)
    .map((rows) => ({
      originCode: rows[0].origin_code,
      originCity: rows[0].origin_city,
      destinationCode: rows[0].destination_code,
      destinationCity: rows[0].destination_city,
      lowestFareInr: Math.min(...rows.map((row) => row.fare_inr)),
      nextDate: rows[0].depart_date,
      dates: new Set(rows.map((row) => row.depart_date)).size,
    }))
    .sort((a, b) => a.lowestFareInr - b.lowestFareInr);
}

/**
 * The fares a visitor is booking, by id, in the order asked for. A fare that
 * is switched off, sold out or departed is simply missing from the result.
 */
export async function getBookableFares(ids: readonly string[]): Promise<FlightFare[]> {
  if (ids.length === 0) return [];

  const { data, error } = await createPublicClient()
    .from("flight_fares")
    .select(PUBLIC_FARE_COLUMNS)
    .in("id", [...ids])
    .eq("active", true)
    .gte("depart_date", today())
    .gt("seats_available", 0);

  if (error) {
    console.error("[flights] bookable fares failed", error.message);
    return [];
  }
  const fares = (data ?? []).map(mapRow);
  return ids
    .map((id) => fares.find((fare) => fare.id === id))
    .filter((fare): fare is FlightFare => fare !== undefined);
}

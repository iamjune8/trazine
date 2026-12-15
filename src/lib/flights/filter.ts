import type { FlightFare } from "./types";
import { timeBucketOf, type TimeBucketId } from "./format";

export type StopsFilter = "0" | "1" | "2+";
export type SortKey = "cheapest" | "earliest" | "fastest";

export type FlightFilters = {
  readonly stops: readonly StopsFilter[];
  readonly times: readonly TimeBucketId[];
  readonly airlines: readonly string[];
  readonly refundableOnly: boolean;
};

export const EMPTY_FILTERS: FlightFilters = {
  stops: [],
  times: [],
  airlines: [],
  refundableOnly: false,
};

function stopsKey(stops: number): StopsFilter {
  if (stops === 0) return "0";
  return stops === 1 ? "1" : "2+";
}

/** An empty group means "any", so a fresh filter shows everything. */
export function matchesFilters(fare: FlightFare, filters: FlightFilters): boolean {
  if (filters.stops.length > 0 && !filters.stops.includes(stopsKey(fare.stops))) return false;
  if (filters.times.length > 0 && !filters.times.includes(timeBucketOf(fare.departTime))) return false;
  if (filters.airlines.length > 0 && !filters.airlines.includes(fare.airlineName)) return false;
  if (filters.refundableOnly && !fare.refundable) return false;
  return true;
}

const comparators: Record<SortKey, (a: FlightFare, b: FlightFare) => number> = {
  cheapest: (a, b) => a.fareInr - b.fareInr || a.departTime.localeCompare(b.departTime),
  earliest: (a, b) => a.departTime.localeCompare(b.departTime) || a.fareInr - b.fareInr,
  fastest: (a, b) => a.durationMinutes - b.durationMinutes || a.fareInr - b.fareInr,
};

export function filterAndSort(
  fares: readonly FlightFare[],
  filters: FlightFilters,
  sort: SortKey,
): FlightFare[] {
  return fares.filter((fare) => matchesFilters(fare, filters)).sort(comparators[sort]);
}

/** Airline names present in the results, for the airline checkboxes. */
export function airlinesIn(fares: readonly FlightFare[]): string[] {
  return [...new Set(fares.map((fare) => fare.airlineName))].sort();
}

/** Adds the value if absent, removes it if present. */
export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

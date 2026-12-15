import type { Database } from "../../supabase/types";
import { CABINS, type Cabin } from "../types";
import { formatShortDate } from "../dates";
import { formatInr } from "../format";
import { airlineCodeOf, normalizeFlightNumber } from "../flightNumber";
import { AIRLINE_NAMES } from "../airlines";
import { AIRPORT_ZONES, flightTiming } from "../airportZones";
import type { ParsedRow, RowCheck } from "./parseRow";

/**
 * Decides what each sheet row does, before anything is saved:
 *  - same date + flight number + PNR as a saved flight → update its seats;
 *  - same date + flight number, saved without a PNR → that flight, PNR added;
 *  - otherwise a new flight. Details the row leaves out are copied from the
 *    same flight number on the nearest date (saved, or earlier in the sheet).
 */

type FareRow = Database["public"]["Tables"]["flight_fares"]["Row"];
export type FareInsert = Database["public"]["Tables"]["flight_fares"]["Insert"];
export type FareUpdate = Database["public"]["Tables"]["flight_fares"]["Update"];

type Base = { readonly row: number; readonly label: string };

export type PlannedRow =
  | (Base & {
      readonly kind: "update";
      readonly pnr: string;
      readonly seats: number;
      readonly changes: readonly string[];
      readonly warnings: readonly string[];
      readonly fareId: string;
      readonly patch: FareUpdate;
    })
  | (Base & { readonly kind: "unchanged"; readonly pnr: string; readonly seats: number; readonly warnings: readonly string[] })
  | (Base & {
      readonly kind: "create";
      readonly pnr: string;
      readonly seats: number;
      readonly changes: readonly string[];
      readonly warnings: readonly string[];
      readonly insert: FareInsert;
    })
  | (Base & { readonly kind: "error"; readonly errors: readonly string[] });

export type PlanContext = {
  /** City name for an airport code, when known. */
  readonly cityOf: (code: string) => string | null;
};

const routeLabel = (flight: string, from: string | undefined, to: string | undefined, date: string) =>
  `${flight} · ${from ?? "?"} → ${to ?? "?"} · ${formatShortDate(date)}`;

const flightOf = (fare: Pick<FareRow, "flight_number">) =>
  normalizeFlightNumber(fare.flight_number) ?? fare.flight_number;

const isCabin = (value: string): value is Cabin => (CABINS as readonly string[]).includes(value);

const daysApart = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;

/** The saved (or earlier new) flight with this number closest to the row's date. */
function sourceFor(row: ParsedRow, fares: readonly FareRow[]): FareRow | undefined {
  return fares
    .filter((fare) => flightOf(fare) === row.flight)
    .toSorted(
      (a, b) =>
        daysApart(a.depart_date, row.date) - daysApart(b.depart_date, row.date) ||
        b.updated_at.localeCompare(a.updated_at),
    )[0];
}

function planUpdate(row: ParsedRow, fare: FareRow): PlannedRow {
  const label = routeLabel(fare.flight_number, fare.origin_code, fare.destination_code, row.date);
  const warnings: string[] = [];
  const entries: [keyof FareUpdate, FareUpdate[keyof FareUpdate], string][] = [];
  const change = <K extends keyof FareUpdate>(key: K, value: FareUpdate[K], note: string) =>
    entries.push([key, value, note]);

  if (row.seats !== fare.seats_available) change("seats_available", row.seats, `Seats ${fare.seats_available} → ${row.seats}`);
  if (fare.pnr === "") change("pnr", row.pnr, "PNR added");
  const fareInr = row.fare ?? fare.fare_inr;
  if (row.fare !== undefined && row.fare !== fare.fare_inr) {
    change("fare_inr", row.fare, `Fare ${formatInr(fare.fare_inr)} → ${formatInr(row.fare)}`);
  }
  if (row.usualFare !== undefined && row.usualFare !== fare.market_fare_inr) {
    change("market_fare_inr", row.usualFare, `Usual fare ${formatInr(row.usualFare)}`);
  } else if (row.usualFare === undefined && fare.market_fare_inr !== null && fare.market_fare_inr < fareInr) {
    change("market_fare_inr", null, "Usual fare removed (now lower than the fare)");
  }
  if (row.refundable !== undefined && row.refundable !== fare.refundable) {
    change("refundable", row.refundable, row.refundable ? "Now refundable" : "Now non-refundable");
  }
  if (row.cabin !== undefined && row.cabin !== fare.cabin) change("cabin", row.cabin, `Cabin → ${row.cabin}`);
  if (row.baggage !== undefined && row.baggage !== fare.baggage) change("baggage", row.baggage, "Baggage updated");
  if (row.fareLabel !== undefined && row.fareLabel !== fare.fare_label) change("fare_label", row.fareLabel, "Fare name updated");
  if (row.notes !== undefined && row.notes !== fare.notes) change("notes", row.notes, "Notes updated");
  if (row.active !== undefined && row.active !== fare.active) {
    change("active", row.active, row.active ? "Shown on website" : "Hidden from website");
  }

  const savedTimes = `${fare.depart_time.slice(0, 5)}–${fare.arrive_time.slice(0, 5)}`;
  if ((row.departs && row.departs !== fare.depart_time.slice(0, 5)) || (row.arrives && row.arrives !== fare.arrive_time.slice(0, 5))) {
    warnings.push(`Times in the sheet differ from the saved flight (${savedTimes}). Edit the flight to change them.`);
  }
  if ((row.from && row.from !== fare.origin_code) || (row.to && row.to !== fare.destination_code)) {
    warnings.push(`Route in the sheet differs from the saved flight (${fare.origin_code} → ${fare.destination_code}).`);
  }

  if (entries.length === 0) {
    return { kind: "unchanged", row: row.row, label, pnr: row.pnr, seats: row.seats, warnings };
  }
  return {
    kind: "update",
    row: row.row,
    label,
    pnr: row.pnr,
    seats: row.seats,
    changes: entries.map(([, , note]) => note),
    warnings,
    fareId: fare.id,
    patch: Object.fromEntries(entries.map(([key, value]) => [key, value])) as FareUpdate,
  };
}

type Schedule = Pick<FareRow, "depart_time" | "arrive_time" | "arrive_day_offset" | "duration_minutes" | "stops" | "via">;

function scheduleFor(
  row: ParsedRow,
  from: string,
  to: string,
  source: FareRow | undefined,
  missing: string[],
): Schedule | null {
  const sameRoute = source !== undefined && source.origin_code === from && source.destination_code === to;

  if (!row.departs && !row.arrives && sameRoute) {
    return {
      depart_time: source.depart_time.slice(0, 5),
      arrive_time: source.arrive_time.slice(0, 5),
      arrive_day_offset: source.arrive_day_offset,
      duration_minutes: source.duration_minutes,
      stops: row.stops ?? source.stops,
      via: row.via ?? source.via,
    };
  }
  if (!row.departs || !row.arrives) {
    missing.push([!row.departs && "Departs", !row.arrives && "Arrives"].filter(Boolean).join(" and ") + " time");
    return null;
  }

  const timing = flightTiming({
    from,
    to,
    departDate: row.date,
    departTime: row.departs,
    arriveTime: row.arrives,
    arriveDayOffset: row.arrivalDay,
  });
  const sameTimes =
    sameRoute && source.depart_time.slice(0, 5) === row.departs && source.arrive_time.slice(0, 5) === row.arrives;
  const duration = row.durationMinutes ?? timing?.durationMinutes ?? (sameTimes ? source.duration_minutes : undefined);
  if (duration === undefined) {
    const unknown = [from, to].filter((code) => !AIRPORT_ZONES[code]).join(" or ");
    missing.push(`Duration, e.g. 3h 20m (we don't know the time zone of ${unknown})`);
    return null;
  }
  return {
    depart_time: row.departs,
    arrive_time: row.arrives,
    arrive_day_offset:
      row.arrivalDay ?? timing?.arriveDayOffset ?? (sameTimes ? source.arrive_day_offset : row.arrives < row.departs ? 1 : 0),
    duration_minutes: duration,
    stops: row.stops ?? (row.via ? 1 : 0),
    via: row.via ?? "",
  };
}

function planCreate(row: ParsedRow, fares: readonly FareRow[], ctx: PlanContext): PlannedRow {
  const source = sourceFor(row, fares);
  const missing: string[] = [];
  const code = airlineCodeOf(row.flight);

  const airline = row.airline ?? source?.airline_name ?? AIRLINE_NAMES[code];
  if (!airline || airline.length < 2) missing.push(`Airline (we don't know code ${code})`);
  const from = row.from ?? source?.origin_code;
  const to = row.to ?? source?.destination_code;
  if (!from || !to) missing.push("From and To (or a Sector like BOM-DXB)");
  const fare = row.fare ?? source?.fare_inr;
  if (fare === undefined) missing.push("Fare");
  const schedule = from && to ? scheduleFor(row, from, to, source, missing) : null;

  const label = routeLabel(row.flight, from, to, row.date);
  if (from && to && from === to) return { kind: "error", row: row.row, label, errors: ["From and To are the same airport."] };
  if (missing.length > 0 || !airline || !from || !to || fare === undefined || !schedule) {
    return {
      kind: "error",
      row: row.row,
      label,
      errors: [
        `This flight isn't saved yet, so the row also needs: ${missing.join("; ")}.`,
        "Or add the flight once in admin; rows for its other dates then copy its details.",
      ],
    };
  }

  const usual = row.usualFare ?? (row.fare === undefined ? source?.market_fare_inr ?? null : null);
  const cabin = row.cabin ?? (source && isCabin(source.cabin) ? source.cabin : "Economy");
  const cityFor = (airport: string, given: string | undefined, saved: readonly [string, string] | undefined) =>
    given ?? (saved && saved[0] === airport ? saved[1] : null) ?? ctx.cityOf(airport) ?? airport;

  const insert: FareInsert = {
    airline_name: airline,
    airline_code: code,
    flight_number: row.flight,
    origin_code: from,
    origin_city: cityFor(from, row.fromCity, source ? [source.origin_code, source.origin_city] : undefined),
    destination_code: to,
    destination_city: cityFor(to, row.toCity, source ? [source.destination_code, source.destination_city] : undefined),
    depart_date: row.date,
    ...schedule,
    cabin,
    fare_label: row.fareLabel ?? source?.fare_label ?? "Special fare",
    fare_inr: fare,
    market_fare_inr: usual !== null && usual >= fare ? usual : null,
    seats_available: row.seats,
    pnr: row.pnr,
    refundable: row.refundable ?? source?.refundable ?? false,
    baggage: row.baggage ?? source?.baggage ?? "",
    notes: row.notes ?? source?.notes ?? "",
    active: row.active ?? true,
  };

  const copied = source && (row.fare === undefined || !row.departs || !row.from);
  return {
    kind: "create",
    row: row.row,
    label,
    pnr: row.pnr,
    seats: row.seats,
    changes: [
      `New: ${row.seats} seat${row.seats === 1 ? "" : "s"} at ${formatInr(fare)}, ${schedule.depart_time}–${schedule.arrive_time}${schedule.arrive_day_offset ? ` +${schedule.arrive_day_offset}` : ""}`,
      ...(copied ? [`Details copied from ${source.flight_number} on ${formatShortDate(source.depart_date)}`] : []),
    ],
    warnings: [],
    insert,
  };
}

/** Lets a later row copy details from a flight added earlier in the same sheet. */
function asSavedFare(insert: FareInsert, row: number): FareRow {
  return {
    id: `sheet-row-${row}`,
    created_at: "",
    updated_at: "",
    airline_code: "",
    arrive_day_offset: 0,
    stops: 0,
    via: "",
    cabin: "Economy",
    fare_label: "Special fare",
    market_fare_inr: null,
    seats_available: 0,
    pnr: "",
    refundable: false,
    baggage: "",
    notes: "",
    active: true,
    ...insert,
  } as FareRow;
}

type Acc = { readonly planned: readonly PlannedRow[]; readonly seen: ReadonlyMap<string, number>; readonly claimed: ReadonlySet<string>; readonly added: readonly FareRow[] };

export function planUpload(checks: readonly RowCheck[], saved: readonly FareRow[], ctx: PlanContext): PlannedRow[] {
  const result = checks.reduce<Acc>(
    (acc, check) => {
      if (!check.ok) {
        return { ...acc, planned: [...acc.planned, { kind: "error", row: check.row, label: check.label, errors: check.errors }] };
      }
      const row = check.row;
      const key = `${row.date}|${row.flight}|${row.pnr}`;
      const earlier = acc.seen.get(key);
      if (earlier !== undefined) {
        const error: PlannedRow = {
          kind: "error",
          row: row.row,
          label: routeLabel(row.flight, row.from, row.to, row.date),
          errors: [`Same flight, date and PNR as row ${earlier}.`],
        };
        return { ...acc, planned: [...acc.planned, error] };
      }
      const seen = new Map([...acc.seen, [key, row.row]]);

      const sameFlightAndDate = saved.filter((fare) => fare.depart_date === row.date && flightOf(fare) === row.flight);
      const exact = sameFlightAndDate.find((fare) => fare.pnr === row.pnr);
      const withoutPnr = sameFlightAndDate.filter((fare) => fare.pnr === "" && !acc.claimed.has(fare.id));

      if (!exact && withoutPnr.length > 1) {
        const error: PlannedRow = {
          kind: "error",
          row: row.row,
          label: routeLabel(row.flight, row.from, row.to, row.date),
          errors: [`${withoutPnr.length} saved ${row.flight} flights on this date have no PNR. Add the PNR to the right one in admin first.`],
        };
        return { ...acc, planned: [...acc.planned, error], seen };
      }

      const target = exact ?? withoutPnr[0];
      if (target) {
        return {
          ...acc,
          planned: [...acc.planned, planUpdate(row, target)],
          seen,
          claimed: new Set([...acc.claimed, target.id]),
        };
      }

      const created = planCreate(row, [...saved, ...acc.added], ctx);
      return {
        ...acc,
        planned: [...acc.planned, created],
        seen,
        added: created.kind === "create" ? [...acc.added, asSavedFare(created.insert, row.row)] : acc.added,
      };
    },
    { planned: [], seen: new Map(), claimed: new Set(), added: [] },
  );
  return [...result.planned];
}

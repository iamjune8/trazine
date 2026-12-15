import type { Sheet } from "./xlsx";

/**
 * Finds the heading row in an uploaded sheet and works out which column is
 * which, whatever the sheet calls them ("Flight No.", "Dep Date", "Avl
 * Seats"...). Supplier sheets differ, so headings are matched loosely.
 */

export const UPLOAD_FIELDS = [
  "date",
  "flight",
  "pnr",
  "seats",
  "sector",
  "from",
  "to",
  "fromCity",
  "toCity",
  "departs",
  "arrives",
  "arrivalDay",
  "arrivalDate",
  "duration",
  "airline",
  "fare",
  "usualFare",
  "stops",
  "via",
  "cabin",
  "refundable",
  "baggage",
  "fareLabel",
  "notes",
  "active",
] as const;

export type UploadField = (typeof UPLOAD_FIELDS)[number];

export const REQUIRED_FIELDS = ["date", "flight", "pnr", "seats"] as const satisfies readonly UploadField[];

export const FIELD_LABELS: Readonly<Record<UploadField, string>> = {
  date: "Date",
  flight: "Flight No",
  pnr: "PNR",
  seats: "Seats",
  sector: "Sector",
  from: "From",
  to: "To",
  fromCity: "From city",
  toCity: "To city",
  departs: "Departs",
  arrives: "Arrives",
  arrivalDay: "Arrival day",
  arrivalDate: "Arrival date",
  duration: "Duration",
  airline: "Airline",
  fare: "Fare",
  usualFare: "Usual fare",
  stops: "Stops",
  via: "Via",
  cabin: "Cabin",
  refundable: "Refundable",
  baggage: "Baggage",
  fareLabel: "Fare name",
  notes: "Traveller notes",
  active: "Show on website",
};

const SYNONYMS: Readonly<Record<UploadField, readonly string[]>> = {
  date: ["date", "travel date", "departure date", "dep date", "dept date", "flight date", "journey date", "dep dt", "travel dt"],
  flight: ["flight no", "flight number", "flight", "flt no", "flt", "flight num", "flights", "flight nos"],
  pnr: ["pnr", "pnr no", "pnr number", "airline pnr", "group pnr", "gds pnr", "booking ref", "booking reference"],
  seats: ["seats", "seats available", "available seats", "avl seats", "avail seats", "available", "balance seats", "seats left", "no of seats", "seat", "avl", "balance", "inventory", "qty"],
  sector: ["sector", "route", "routing"],
  from: ["from", "origin", "from airport", "dep airport", "departure airport", "dep city code", "board point"],
  to: ["to", "destination", "dest", "to airport", "arr airport", "arrival airport", "off point"],
  fromCity: ["from city", "origin city", "departure city"],
  toCity: ["to city", "destination city", "arrival city"],
  departs: ["departs", "dep time", "dept time", "departure time", "dep", "std", "etd", "departure"],
  arrives: ["arrives", "arr time", "arrival time", "arr", "sta", "eta", "arrival"],
  arrivalDay: ["arrival day", "arr day", "day change", "+1", "next day", "arrives on"],
  arrivalDate: ["arrival date", "arr date", "arr dt"],
  duration: ["duration", "flying time", "journey time", "travel time", "flight time", "block time"],
  airline: ["airline", "carrier", "airline name", "carrier name"],
  fare: ["fare", "price", "fare inr", "fare rs", "rate", "selling fare", "sell fare", "sale fare", "adult fare", "fare per person", "offer fare", "net fare", "amount"],
  usualFare: ["usual fare", "market fare", "regular fare", "mrp", "was", "original fare", "published fare"],
  stops: ["stops", "stop", "no of stops"],
  via: ["via", "connection", "stopover", "layover"],
  cabin: ["cabin", "class", "cabin class", "travel class"],
  refundable: ["refundable", "refund", "refundability"],
  baggage: ["baggage", "bag", "bags", "luggage", "check in baggage", "baggage allowance"],
  fareLabel: ["fare name", "fare type", "fare label", "fare basis name"],
  // Only notes meant for travellers: a supplier's "Remarks" stays out of the website.
  notes: ["traveller notes", "traveler notes", "notes for travellers", "notes"],
  active: ["show on website", "active", "status", "on sale", "live", "show"],
};

function normalizeHeading(heading: string): string {
  return heading.toLowerCase().replace(/[^a-z0-9+]+/g, " ").trim();
}

/** Looser rules for headings no synonym matched. */
function guessField(heading: string): UploadField | null {
  if (/\bpnr\b/.test(heading)) return "pnr";
  if (/\bseats?\b/.test(heading) && !/\b(total|sold|booked|blocked|used)\b/.test(heading)) return "seats";
  if (/\b(flight|flt)\b.*\b(no|number|num)\b/.test(heading)) return "flight";
  if (/\b(dep|dept|departure)\b.*\btime\b/.test(heading)) return "departs";
  if (/\b(arr|arrival)\b.*\btime\b/.test(heading)) return "arrives";
  if (/\b(arr|arrival)\b.*\bdate\b/.test(heading)) return "arrivalDate";
  if (/\b(dep|dept|departure|travel|journey|flight)\b.*\bdate\b/.test(heading)) return "date";
  if (/\bfare\b/.test(heading) && /\b(usual|market|regular|mrp|was|original|published)\b/.test(heading)) return "usualFare";
  if (/\b(fare|price)\b/.test(heading)) return "fare";
  return null;
}

export function fieldForHeading(heading: string): UploadField | null {
  const normalized = normalizeHeading(heading);
  if (!normalized) return null;
  const exact = UPLOAD_FIELDS.find((field) => SYNONYMS[field].includes(normalized));
  return exact ?? guessField(normalized);
}

export type RawRow = {
  /** Row number as Excel shows it, for messages. */
  readonly row: number;
  readonly values: Partial<Record<UploadField, string>>;
};

export type FoundTable = {
  readonly sheetName: string;
  readonly rows: readonly RawRow[];
  readonly ignoredHeadings: readonly string[];
};

export type TableResult =
  | { readonly ok: true; readonly table: FoundTable }
  | { readonly ok: false; readonly error: string };

type HeadingMatch = { readonly columns: ReadonlyMap<number, UploadField>; readonly ignored: string[] };

function matchHeadings(cells: readonly string[]): HeadingMatch {
  const columns = new Map<number, UploadField>();
  const ignored: string[] = [];
  cells.forEach((cell, index) => {
    const field = fieldForHeading(cell);
    if (field && ![...columns.values()].includes(field)) columns.set(index, field);
    else if (cell.trim()) ignored.push(cell.trim());
  });
  return { columns, ignored };
}

const requiredFound = (match: HeadingMatch) =>
  REQUIRED_FIELDS.filter((field) => [...match.columns.values()].includes(field)).length;

/**
 * The first sheet (in tab order) with Date, Flight No, PNR and Seats
 * headings in its first 15 rows, and the rows under them.
 */
/** Sheets the template ships for reading, never for importing. */
const GUIDE_SHEETS = /^(example|examples|how to fill|instructions|help|read me|readme)$/i;

function rowsUnder(sheet: Sheet, headerIndex: number, columns: ReadonlyMap<number, UploadField>): RawRow[] {
  return sheet.rows
    .slice(headerIndex + 1)
    .map((cells, offset): RawRow => {
      const values = Object.fromEntries(
        [...columns.entries()]
          .map(([index, field]) => [field, (cells[index] ?? "").trim()] as const)
          .filter(([, value]) => value !== ""),
      ) as Partial<Record<UploadField, string>>;
      return { row: headerIndex + offset + 2, values };
    })
    // Blank lines, totals and notes under the table have no date, flight or PNR.
    .filter(({ values }) => values.date || values.flight || values.pnr);
}

export function findTable(sheets: readonly Sheet[]): TableResult {
  const candidates = sheets
    .filter((sheet) => !GUIDE_SHEETS.test(sheet.name.trim()))
    .flatMap((sheet) => sheet.rows.slice(0, 15).map((cells, index) => ({ sheet, index, match: matchHeadings(cells) })));
  const tables = candidates
    .filter((c) => requiredFound(c.match) === REQUIRED_FIELDS.length)
    .map((c) => ({ ...c, rows: rowsUnder(c.sheet, c.index, c.match.columns) }));
  // The first sheet with seats in it; a blank copy of the template comes second.
  const found = tables.find((t) => t.rows.length > 0) ?? tables[0];

  if (!found) {
    const best = candidates.reduce<(typeof candidates)[number] | null>(
      (top, c) => (!top || requiredFound(c.match) > requiredFound(top.match) ? c : top),
      null,
    );
    const missing = REQUIRED_FIELDS.filter((field) => ![...(best?.match.columns.values() ?? [])].includes(field)).map(
      (field) => FIELD_LABELS[field],
    );
    return {
      ok: false,
      error: `Couldn't find the ${missing.join(", ")} column${missing.length === 1 ? "" : "s"}. The heading row needs Date, Flight No, PNR and Seats.`,
    };
  }

  if (found.rows.length === 0) {
    return { ok: false, error: `The "${found.sheet.name}" sheet has headings but no rows of seats under them.` };
  }
  return {
    ok: true,
    table: { sheetName: found.sheet.name, rows: found.rows, ignoredHeadings: found.match.ignored },
  };
}

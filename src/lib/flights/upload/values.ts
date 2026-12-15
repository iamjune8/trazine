import type { Cabin } from "../types";

/**
 * Readers for single cells. Each takes the text of a cell and returns the
 * value, or null when the text can't be read that way. Indian sheets write
 * dates day-first, so 05/01/2027 is 5 January.
 */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const pad = (n: number) => String(n).padStart(2, "0");

function validDate(y: number, m: number, d: number): string | null {
  const when = new Date(Date.UTC(y, m - 1, d));
  return when.getUTCFullYear() === y && when.getUTCMonth() === m - 1 && when.getUTCDate() === d
    ? `${y}-${pad(m)}-${pad(d)}`
    : null;
}

function fullYear(year: string | undefined, month: number, day: number, todayISO: string): number {
  if (year) return year.length === 2 ? 2000 + Number(year) : Number(year);
  // No year: the next time that day comes round.
  const thisYear = Number(todayISO.slice(0, 4));
  const candidate = `${thisYear}-${pad(month)}-${pad(day)}`;
  return candidate < todayISO ? thisYear + 1 : thisYear;
}

const monthOf = (name: string) => MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1;

/** "29/12/2026", "29-Dec-26", "Tue, 29 Dec 2026", "2026-12-29" or an Excel serial → "2026-12-29". */
export function parseDate(input: string, todayISO: string): string | null {
  const text = input.trim().replace(/\s+/g, " ");

  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T].*)?$/);
  if (iso) return validDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  if (/^\d{5}(\.\d+)?$/.test(text)) {
    const serial = Math.floor(Number(text));
    if (serial < 30_000 || serial > 80_000) return null;
    const when = new Date(Date.UTC(1899, 11, 30) + serial * 86_400_000);
    return validDate(when.getUTCFullYear(), when.getUTCMonth() + 1, when.getUTCDate());
  }

  const numeric = text.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})(?: .*)?$/);
  if (numeric) {
    const [a, b] = [Number(numeric[1]), Number(numeric[2])];
    // Day first unless that can't be right (US style 12/29/2026).
    const [day, month] = a <= 12 && b > 12 ? [b, a] : [a, b];
    return validDate(fullYear(numeric[3], month, day, todayISO), month, day);
  }

  const dayFirst = text.match(/^(?:[a-z]{3,9},? )?(\d{1,2})(?:st|nd|rd|th)?[ ./-]?([a-z]{3,9})\.?(?:[ ./,-]+(\d{4}|\d{2}))?$/i);
  if (dayFirst && monthOf(dayFirst[2]) > 0) {
    const [day, month] = [Number(dayFirst[1]), monthOf(dayFirst[2])];
    return validDate(fullYear(dayFirst[3], month, day, todayISO), month, day);
  }

  const monthFirst = text.match(/^(?:[a-z]{3,9},? )?([a-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,?(?: (\d{4}))?$/i);
  if (monthFirst && monthOf(monthFirst[1]) > 0) {
    const [day, month] = [Number(monthFirst[2]), monthOf(monthFirst[1])];
    return validDate(fullYear(monthFirst[3], month, day, todayISO), month, day);
  }
  return null;
}

/** "21:05", "2105", "9:05 PM", "21.05 hrs", "2026-12-29 21:05" or a day fraction → "21:05". */
export function parseTime(input: string): string | null {
  const text = input.trim().toLowerCase().replace(/\s*(hrs|hr|h)$/, "");

  const fraction = text.match(/^0?\.\d+$/);
  if (fraction) {
    const minutes = Math.round(Number(text) * 1440) % 1440;
    return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
  }

  const clock =
    text.match(/(?:^|\s)(\d{1,2})[:.](\d{2})(?::\d{2})?\s*([ap])?\.?m?\.?$/) ??
    text.match(/^(\d{1,2})(\d{2})\s*([ap])?\.?m?\.?$/) ??
    text.match(/^(\d{1,2})()\s*([ap])\.?m\.?$/);
  if (!clock) return null;

  const minutes = Number(clock[2] || 0);
  const hour12 = Number(clock[1]);
  const meridiem = clock[3];
  if (meridiem && (hour12 < 1 || hour12 > 12)) return null;
  const hours = meridiem === "p" ? (hour12 % 12) + 12 : meridiem === "a" ? hour12 % 12 : hour12;
  return hours < 24 && minutes < 60 ? `${pad(hours)}:${pad(minutes)}` : null;
}

/** "3h 20m", "3 hrs 20 mins", "3:20", "200" (minutes) or "3.5" (hours) → minutes. */
export function parseDuration(input: string): number | null {
  const text = input.trim().toLowerCase();
  const parts = text.match(/^(?:(\d+(?:\.\d+)?)\s*h(?:ours?|rs?)?)?\s*(?:(\d+)\s*m(?:ins?|inutes?)?)?$/);
  const clock = text.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  const plain = text.match(/^\d+(?:\.\d+)?$/);

  const minutes = clock
    ? Number(clock[1]) * 60 + Number(clock[2])
    : plain
      ? Number(text) < 20
        ? Math.round(Number(text) * 60)
        : Math.round(Number(text))
      : parts && (parts[1] || parts[2])
        ? Math.round(Number(parts[1] ?? 0) * 60) + Number(parts[2] ?? 0)
        : null;
  return minutes !== null && minutes >= 20 && minutes <= 2880 ? minutes : null;
}

/** "4", "04", "4.0" → 4. */
export function parseWhole(input: string): number | null {
  const text = input.trim().replace(/,/g, "");
  return /^\d+(\.0+)?$/.test(text) ? Number.parseInt(text, 10) : null;
}

/** "₹17,990", "Rs. 17990/-", "INR 17,990.00" → 17990. */
export function parseMoney(input: string): number | null {
  const text = input
    .trim()
    .toLowerCase()
    .replace(/₹|inr|rs\.?|\/-|,|\s/g, "");
  return /^\d+(\.\d+)?$/.test(text) ? Math.round(Number(text)) : null;
}

/** Yes/No in the forms supplier sheets use. */
export function parseYesNo(input: string): boolean | null {
  const text = input.trim().toLowerCase().replace(/[\s_-]+/g, " ");
  if (["yes", "y", "true", "1", "refundable", "ref", "on", "live", "active", "show"].includes(text)) return true;
  if (["no", "n", "false", "0", "non refundable", "nonrefundable", "nr", "non ref", "off", "hidden", "hide", "inactive"].includes(text)) {
    return false;
  }
  return null;
}

export function parseCabin(input: string): Cabin | null {
  const text = input.trim().toLowerCase();
  if (["economy", "eco", "econ", "y", "economy class"].includes(text)) return "Economy";
  if (["premium economy", "premium", "prem economy", "pe", "w"].includes(text)) return "Premium economy";
  if (["business", "business class", "biz", "j", "c"].includes(text)) return "Business";
  if (["first", "first class", "f"].includes(text)) return "First";
  return null;
}

/** "Non-stop", "direct", "0", "1 stop" → 0–3. */
export function parseStops(input: string): number | null {
  const text = input.trim().toLowerCase();
  if (/^(non ?-?stop|direct|nil|none)$/.test(text)) return 0;
  const count = text.match(/^(\d)\b/);
  return count && Number(count[1]) <= 3 ? Number(count[1]) : null;
}

/** "+1", "1", "next day", "same day" → 0–2. */
export function parseArrivalDay(input: string): number | null {
  const text = input.trim().toLowerCase();
  if (/^(same day|0|\+0|no)$/.test(text)) return 0;
  if (/^(next day|\+?1|yes)$/.test(text)) return 1;
  if (/^\+?2$/.test(text)) return 2;
  return null;
}

/** "BOM", "bom" or "Mumbai (BOM)" → "BOM". */
export function parseAirportCode(input: string): string | null {
  const text = input.trim();
  const code = text.match(/\(([a-z]{3})\)\s*$/i)?.[1] ?? (/^[a-z]{3}$/i.test(text) ? text : null);
  return code ? code.toUpperCase() : null;
}

/** "BOM-DXB", "BOM / DXB", "BOM→DXB" or "BOMDXB" → ["BOM", "DXB"]. */
export function parseSector(input: string): [string, string] | null {
  const text = input.trim().toUpperCase();
  const match = text.match(/^([A-Z]{3})\s*(?:[-–/>→]+|\s+TO\s+|\s+)?\s*([A-Z]{3})$/);
  return match ? [match[1], match[2]] : null;
}

/** "abc 123" → "ABC123"; null when it isn't 4–10 letters and digits. */
export function parsePnr(input: string): string | null {
  const text = input.replace(/\s+/g, "").toUpperCase();
  return /^[A-Z0-9]{4,10}$/.test(text) ? text : null;
}

/** Excel turned something like "2E1234" into a number. */
export function looksLikeMangledNumber(input: string): boolean {
  return /^\d+(\.\d+)?E[+-]?\d+$/i.test(input.trim());
}

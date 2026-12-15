import { addDaysISO } from "./dates";

/**
 * Time zone of each airport the agency sells, so the Excel upload can work
 * out flight time and the "+1 day" from local departure and arrival times.
 * An airport missing here just needs a Duration column in the sheet.
 */
export const AIRPORT_ZONES: Readonly<Record<string, string>> = {
  BOM: "Asia/Kolkata",
  DEL: "Asia/Kolkata",
  BLR: "Asia/Kolkata",
  HYD: "Asia/Kolkata",
  MAA: "Asia/Kolkata",
  CCU: "Asia/Kolkata",
  PNQ: "Asia/Kolkata",
  AMD: "Asia/Kolkata",
  GOI: "Asia/Kolkata",
  GOX: "Asia/Kolkata",
  COK: "Asia/Kolkata",
  DXB: "Asia/Dubai",
  DWC: "Asia/Dubai",
  AUH: "Asia/Dubai",
  SHJ: "Asia/Dubai",
  FJR: "Asia/Dubai",
  RKT: "Asia/Dubai",
  DOH: "Asia/Qatar",
  MCT: "Asia/Muscat",
  BAH: "Asia/Bahrain",
  KWI: "Asia/Kuwait",
  RUH: "Asia/Riyadh",
  JED: "Asia/Riyadh",
  DMM: "Asia/Riyadh",
  ELQ: "Asia/Riyadh",
  SIN: "Asia/Singapore",
  BKK: "Asia/Bangkok",
  DMK: "Asia/Bangkok",
  HKT: "Asia/Bangkok",
  KBV: "Asia/Bangkok",
  DPS: "Asia/Makassar",
  KUL: "Asia/Kuala_Lumpur",
  MLE: "Indian/Maldives",
  CMB: "Asia/Colombo",
  KTM: "Asia/Kathmandu",
  HAN: "Asia/Ho_Chi_Minh",
  SGN: "Asia/Ho_Chi_Minh",
  DAD: "Asia/Ho_Chi_Minh",
  HKG: "Asia/Hong_Kong",
  NRT: "Asia/Tokyo",
  HND: "Asia/Tokyo",
  NBO: "Africa/Nairobi",
  ALA: "Asia/Almaty",
  IST: "Europe/Istanbul",
  CDG: "Europe/Paris",
  LHR: "Europe/London",
  FRA: "Europe/Berlin",
  ZRH: "Europe/Zurich",
  FCO: "Europe/Rome",
  AMS: "Europe/Amsterdam",
};

/** Cities for connection hubs that aren't in the search list. */
export const EXTRA_AIRPORT_CITIES: Readonly<Record<string, string>> = {
  GOX: "Goa (Mopa)",
  DWC: "Dubai (Al Maktoum)",
  AUH: "Abu Dhabi",
  DOH: "Doha",
  BAH: "Bahrain",
  KWI: "Kuwait",
  DMK: "Bangkok (Don Mueang)",
  KBV: "Krabi",
  DAD: "Da Nang",
  HKG: "Hong Kong",
  HND: "Tokyo (Haneda)",
};

function zoneOffsetMinutes(zone: string, utcMs: number): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(utcMs));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUtc = Date.UTC(part("year"), part("month") - 1, part("day"), part("hour"), part("minute"));
  return Math.round((asUtc - utcMs) / 60_000);
}

/** A local date and "HH:MM" at an airport → the UTC instant, summer time included. */
function localToUtc(dateISO: string, time: string, zone: string): number {
  const [y, m, d] = dateISO.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const naive = Date.UTC(y, m - 1, d, hh, mm);
  const guess = naive - zoneOffsetMinutes(zone, naive) * 60_000;
  return naive - zoneOffsetMinutes(zone, guess) * 60_000;
}

/**
 * Flight time and arrival day from local times at both ends. Without a
 * known arrival day it takes the first one (same day, +1, +2) that gives a
 * real flight time. Null when either airport's time zone is unknown.
 */
export function flightTiming(params: {
  from: string;
  to: string;
  departDate: string;
  departTime: string;
  arriveTime: string;
  arriveDayOffset?: number;
}): { durationMinutes: number; arriveDayOffset: number } | null {
  const fromZone = AIRPORT_ZONES[params.from];
  const toZone = AIRPORT_ZONES[params.to];
  if (!fromZone || !toZone) return null;

  const departs = localToUtc(params.departDate, params.departTime, fromZone);
  const offsets = params.arriveDayOffset === undefined ? [0, 1, 2] : [params.arriveDayOffset];
  const timings = offsets.map((offset) => ({
    arriveDayOffset: offset,
    durationMinutes: Math.round(
      (localToUtc(addDaysISO(params.departDate, offset), params.arriveTime, toZone) - departs) / 60_000,
    ),
  }));
  return timings.find((t) => t.durationMinutes >= 20 && t.durationMinutes <= 2880) ?? null;
}

/**
 * Plain rules for passenger details on a flight booking, shared by the
 * booking form (hints), the API route (checks) and the admin (labels).
 * No I/O here, so it can be tested on its own.
 */

import { formatLongDate } from "../dates";

export const ADULT_TITLES = ["Mr", "Mrs", "Ms"] as const;
export const CHILD_TITLES = ["Mstr", "Miss"] as const;
export const TITLES = [...ADULT_TITLES, ...CHILD_TITLES] as const;
export type Title = (typeof TITLES)[number];

export const PAX_TYPES = ["adult", "child"] as const;
export type PaxType = (typeof PAX_TYPES)[number];

/** Airline age bands, by age on the day of the first flight. */
export const ADULT_MIN_AGE = 12;
export const CHILD_MIN_AGE = 2;

/** Most destinations want the passport valid this long after the trip. */
export const PASSPORT_VALID_MONTHS = 6;

export const MAX_TRAVELLERS = 9;

export function titlesFor(paxType: PaxType): readonly Title[] {
  return paxType === "adult" ? ADULT_TITLES : CHILD_TITLES;
}

export function paxTypeLabel(paxType: PaxType): string {
  return paxType === "adult" ? "Adult" : "Child";
}

export function genderOfTitle(title: Title): "Male" | "Female" {
  return title === "Mr" || title === "Mstr" ? "Male" : "Female";
}

/** Passenger i is an adult for the first `adults` places, then a child. */
export function paxTypeAt(index: number, adults: number): PaxType {
  return index < adults ? "adult" : "child";
}

/** Upper case, single spaces: how airline systems hold names. */
export function normalizeName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").toUpperCase();
}

export function normalizePassportNumber(raw: string): string {
  return raw.replace(/[\s-]/g, "").toUpperCase();
}

/** Digits only, keeping a leading + for international numbers. */
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

/** Full years between a date of birth and a day, both YYYY-MM-DD. */
export function ageOn(dateOfBirth: string, day: string): number {
  const [by, bm, bd] = dateOfBirth.split("-").map(Number);
  const [y, m, d] = day.split("-").map(Number);
  const hadBirthday = m > bm || (m === bm && d >= bd);
  return y - by - (hadBirthday ? 0 : 1);
}

/** YYYY-MM-DD plus whole months, clamped to the month's last day. */
export function addMonthsISO(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

export type PassengerDates = {
  readonly paxType: PaxType;
  readonly title: Title;
  readonly dateOfBirth: string;
  readonly passportIssueDate: string;
  readonly passportExpiryDate: string;
};

export type TripDates = {
  /** Today in India, YYYY-MM-DD. */
  readonly today: string;
  readonly firstFlightDate: string;
  readonly lastFlightDate: string;
};

type FieldErrors = Readonly<Record<string, string>>;

/**
 * Checks that need the trip's dates: age band, passport dates and validity.
 * Returns messages keyed by field name; empty when everything is fine.
 */
export function checkPassengerDates(passenger: PassengerDates, trip: TripDates): FieldErrors {
  const errors: Record<string, string> = {};
  const { dateOfBirth, passportIssueDate, passportExpiryDate, paxType } = passenger;

  if (!titlesFor(paxType).includes(passenger.title)) {
    errors.title = paxType === "adult" ? "Choose Mr, Mrs or Ms." : "Choose Mstr or Miss.";
  }

  if (dateOfBirth >= trip.today) {
    errors.dateOfBirth = "Enter the date of birth from the passport.";
  } else {
    const age = ageOn(dateOfBirth, trip.firstFlightDate);
    if (paxType === "adult" && age < ADULT_MIN_AGE) {
      errors.dateOfBirth = `Adults must be ${ADULT_MIN_AGE} or older on the day of the flight. Book this traveller as a child.`;
    } else if (paxType === "child" && age < CHILD_MIN_AGE) {
      errors.dateOfBirth = "Infants under 2 can't be booked online. Call us and we'll add them to your booking.";
    } else if (paxType === "child" && age >= ADULT_MIN_AGE) {
      errors.dateOfBirth = `Travellers ${ADULT_MIN_AGE} or older on the day of the flight count as adults.`;
    }
  }

  if (passportIssueDate > trip.today) {
    errors.passportIssueDate = "The issue date can't be in the future.";
  } else if (passportIssueDate < dateOfBirth) {
    errors.passportIssueDate = "The issue date can't be before the date of birth.";
  }

  const validUntil = addMonthsISO(trip.lastFlightDate, PASSPORT_VALID_MONTHS);
  if (passportExpiryDate <= passportIssueDate) {
    errors.passportExpiryDate = "The expiry date must be after the issue date.";
  } else if (passportExpiryDate < validUntil) {
    errors.passportExpiryDate = `The passport must be valid until at least ${formatLongDate(validUntil)} (${PASSPORT_VALID_MONTHS} months after the last flight). Renew it before booking, or call us.`;
  }

  return errors;
}

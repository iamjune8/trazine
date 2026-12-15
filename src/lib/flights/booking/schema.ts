import { z } from "zod";
import { isISODate } from "../dates";
import { isCountryCode } from "./countries";
import {
  MAX_TRAVELLERS,
  PAX_TYPES,
  TITLES,
  checkPassengerDates,
  normalizeName,
  normalizePassportNumber,
  normalizePhone,
  paxTypeAt,
  type TripDates,
} from "./rules";

/** The passenger fields the form sends, in form order. */
export const PASSENGER_FIELDS = [
  "title",
  "firstName",
  "lastName",
  "dateOfBirth",
  "nationality",
  "passportNumber",
  "passportIssueDate",
  "passportExpiryDate",
] as const;
export type PassengerField = (typeof PASSENGER_FIELDS)[number];

const isoDate = (label: string) =>
  z.string({ error: `Enter the ${label}.` }).refine(isISODate, { error: `Enter the ${label}.` });

const passengerName = (label: string) =>
  z
    .string({ error: `Enter the ${label}.` })
    .transform(normalizeName)
    .pipe(
      z
        .string()
        .min(1, { error: `Enter the ${label}.` })
        .max(40, { error: "Use at most 40 letters." })
        .regex(/^[A-Z]+( [A-Z]+)*$/, {
          error: "Letters and spaces only, exactly as on the passport (no dots, hyphens or apostrophes).",
        }),
    );

export const passengerSchema = z.object({
  paxType: z.enum(PAX_TYPES),
  title: z.enum(TITLES, { error: "Choose a title." }),
  firstName: passengerName("first name"),
  lastName: passengerName("last name"),
  dateOfBirth: isoDate("date of birth"),
  nationality: z.string().refine(isCountryCode, { error: "Choose a nationality." }),
  passportNumber: z
    .string({ error: "Enter the passport number." })
    .transform(normalizePassportNumber)
    .pipe(z.string().regex(/^[A-Z0-9]{6,12}$/, { error: "Enter the passport number: 6 to 12 letters and numbers." })),
  passportIssueDate: isoDate("passport issue date"),
  passportExpiryDate: isoDate("passport expiry date"),
});
export type PassengerInput = z.infer<typeof passengerSchema>;

export const bookingRequestSchema = z.object({
  outboundFareId: z.uuid(),
  returnFareId: z.uuid().nullable(),
  adults: z.number().int().min(1).max(MAX_TRAVELLERS),
  children: z.number().int().min(0).max(MAX_TRAVELLERS - 1),
  contactEmail: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Enter a valid email address." }).max(200)),
  contactPhone: z
    .string()
    .transform(normalizePhone)
    .pipe(z.string().regex(/^\+?[0-9]{8,15}$/, { error: "Enter a valid mobile number." })),
  passengers: z.array(passengerSchema).min(1).max(MAX_TRAVELLERS),
  consent: z.literal(true, { error: "Please confirm the details match the passports." }),
  turnstileToken: z.string().max(4096).optional(),
  /** Honeypot: real people never fill this in. */
  company: z.string().max(200).optional(),
});
export type BookingRequest = z.infer<typeof bookingRequestSchema>;

export type FieldErrors = Readonly<Record<string, string>>;

/** Field key for a passenger's field, e.g. "passengers.0.firstName". */
export function passengerFieldKey(index: number, field: PassengerField): string {
  return `passengers.${index}.${field}`;
}

/** zod issues as one message per field path (the first one wins). */
export function issuesToFieldErrors(error: z.ZodError): FieldErrors {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    const key = issue.path.join(".");
    return key in acc ? acc : { ...acc, [key]: issue.message };
  }, {});
}

/**
 * Checks across the whole booking once the schema has passed: traveller
 * counts, each passenger's age band, and passport dates against the trip.
 */
export function checkBookingRequest(request: BookingRequest, trip: TripDates): FieldErrors {
  const expected = request.adults + request.children;
  if (expected > MAX_TRAVELLERS || request.passengers.length !== expected) {
    return { passengers: "The number of passengers doesn't match the travellers chosen." };
  }

  return request.passengers.reduce<Record<string, string>>((acc, passenger, index) => {
    if (passenger.paxType !== paxTypeAt(index, request.adults)) {
      return { ...acc, passengers: "The number of passengers doesn't match the travellers chosen." };
    }
    const dateErrors = checkPassengerDates(passenger, trip);
    const keyed = Object.fromEntries(
      Object.entries(dateErrors).map(([field, message]) => [`passengers.${index}.${field}`, message]),
    );
    return { ...acc, ...keyed };
  }, {});
}

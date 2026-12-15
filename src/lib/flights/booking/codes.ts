import { randomBytes, randomInt } from "node:crypto";

/** No 0/O or 1/I, so a reference read out on the phone can't be misheard. */
const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Short booking reference for people, e.g. "TM7K3QX9". Server only. */
export function generateBookingReference(): string {
  const body = Array.from({ length: 6 }, () => REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)]).join("");
  return `TM${body}`;
}

/**
 * The secret in the traveller's ticket link: 32 random bytes, URL-safe,
 * 43 characters. Anyone holding it can see the ticket, so it is long
 * enough that it can't be guessed. Server only.
 */
export function generateTicketToken(): string {
  return randomBytes(32).toString("base64url");
}

export function isTicketToken(value: string): boolean {
  return /^[A-Za-z0-9_-]{32,64}$/.test(value);
}

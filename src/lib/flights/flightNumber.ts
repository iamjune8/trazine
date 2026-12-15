/**
 * Flight numbers come in as "6E1441", "6e-1441", "6E 01441" or "6E 1441".
 * They are stored one way, "6E 1441" (and "AI 2651, AI 6543" for a
 * connection), so an Excel row always finds the flight saved in admin.
 */

const SEGMENT = /^([A-Z0-9]{2})[\s-]*0*(\d{1,4}[A-Z]?)$/;

/** "6e-1441 / 6E1442" → "6E 1441, 6E 1442"; null when it isn't a flight number. */
export function normalizeFlightNumber(input: string): string | null {
  const segments = input
    .toUpperCase()
    .split(/[,/+&]|\bAND\b/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (segments.length === 0 || segments.length > 4) return null;

  const normalized = segments.map((segment) => {
    const match = segment.match(SEGMENT);
    return match ? `${match[1]} ${match[2]}` : null;
  });
  return normalized.every((s): s is string => s !== null) ? normalized.join(", ") : null;
}

/** The airline's 2-character code from a normalized flight number: "6E 1441" → "6E". */
export function airlineCodeOf(flightNumber: string): string {
  return flightNumber.slice(0, 2);
}

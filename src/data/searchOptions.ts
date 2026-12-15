/**
 * Option lists for the homepage search bar. Kept as plain data so the panels
 * stay small and the lists can be edited without touching any component.
 */

export type Airport = { readonly code: string; readonly city: string };

/** Indian departure airports, most-used first. Mumbai is the default. */
export const indianAirports: readonly Airport[] = [
  { code: "BOM", city: "Mumbai" },
  { code: "DEL", city: "Delhi" },
  { code: "BLR", city: "Bengaluru" },
  { code: "HYD", city: "Hyderabad" },
  { code: "MAA", city: "Chennai" },
  { code: "CCU", city: "Kolkata" },
  { code: "PNQ", city: "Pune" },
  { code: "AMD", city: "Ahmedabad" },
  { code: "GOI", city: "Goa" },
  { code: "COK", city: "Kochi" },
];

/**
 * International airports for the destinations the agency sells, Gulf
 * sectors from Mumbai first. Any other airport still works: a fare loaded
 * in admin adds its airports to the search, and a typed 3-letter code is
 * searched as is.
 */
export const internationalAirports: readonly Airport[] = [
  { code: "DXB", city: "Dubai" },
  { code: "SHJ", city: "Sharjah" },
  { code: "FJR", city: "Fujairah" },
  { code: "RKT", city: "Ras Al Khaimah" },
  { code: "MCT", city: "Muscat" },
  { code: "RUH", city: "Riyadh" },
  { code: "JED", city: "Jeddah" },
  { code: "DMM", city: "Dammam" },
  { code: "ELQ", city: "Qassim (Buraidah)" },
  { code: "SIN", city: "Singapore" },
  { code: "BKK", city: "Bangkok" },
  { code: "HKT", city: "Phuket" },
  { code: "DPS", city: "Bali (Denpasar)" },
  { code: "KUL", city: "Kuala Lumpur" },
  { code: "MLE", city: "Malé (Maldives)" },
  { code: "CMB", city: "Colombo" },
  { code: "KTM", city: "Kathmandu" },
  { code: "HAN", city: "Hanoi" },
  { code: "SGN", city: "Ho Chi Minh City" },
  { code: "NRT", city: "Tokyo (Narita)" },
  { code: "NBO", city: "Nairobi" },
  { code: "ALA", city: "Almaty" },
  { code: "CDG", city: "Paris" },
  { code: "LHR", city: "London" },
  { code: "FRA", city: "Frankfurt" },
  { code: "ZRH", city: "Zurich" },
  { code: "FCO", city: "Rome" },
  { code: "AMS", city: "Amsterdam" },
  { code: "IST", city: "Istanbul" },
];

export const allAirports: readonly Airport[] = [...indianAirports, ...internationalAirports];

/** Sectors the agency sells most from each departure city, listed first in "To". */
export const popularSectors: Readonly<Record<string, readonly string[]>> = {
  BOM: ["DXB", "SHJ", "FJR", "RKT", "RUH", "JED", "DMM", "MCT", "ELQ"],
};

export function airportLabel(airport: Airport): string {
  return `${airport.city} (${airport.code})`;
}

export const cabinClasses = ["Economy", "Premium economy", "Business", "First"] as const;

export const tripStyles = [
  "Premium",
  "Affordable",
  "Honeymoon",
  "Family",
  "Group tour",
] as const;

export const visaPurposes = ["Tourism", "Visiting family", "Business"] as const;

export const coverNeeds = ["Travel insurance", "Forex card & currency", "Both"] as const;

/** The next `count` months as "December 2026"-style labels, in India time. */
export function upcomingMonths(count = 12, from = new Date()): string[] {
  const [y, m] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" })
    .format(from)
    .split("-")
    .map(Number);
  return Array.from({ length: count }, (_, i) =>
    new Date(Date.UTC(y, m - 1 + i, 1)).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  );
}

function parseISO(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** "2026-12-16" → "16 Dec 2026". Empty or invalid input gives "". */
export function formatTravelDate(iso: string): string {
  const date = parseISO(iso);
  return date
    ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    : "";
}

/** "2026-12-16" → "Wednesday". */
export function weekdayOf(iso: string): string {
  const date = parseISO(iso);
  return date ? date.toLocaleDateString("en-IN", { weekday: "long", timeZone: "UTC" }) : "";
}

export type Travellers = { readonly adults: number; readonly children: number };

export function travellersLabel({ adults, children }: Travellers): string {
  const parts = [`${adults} adult${adults === 1 ? "" : "s"}`];
  if (children > 0) parts.push(`${children} child${children === 1 ? "" : "ren"}`);
  return parts.join(", ");
}

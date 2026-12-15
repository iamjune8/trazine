import { allAirports, popularSectors } from "@/data/searchOptions";
import type { LiveRoute } from "@/lib/flights/types";

export type AirportOption = { readonly code: string; readonly city: string; readonly label: string };

const toOption = (code: string, city: string): AirportOption => ({
  code,
  city,
  label: `${city} (${code})`,
});

/**
 * The built-in airport list plus any airport that only appears in a live
 * fare (so a route loaded in admin is always pickable), without duplicates.
 */
export function airportOptions(routes: readonly LiveRoute[]): AirportOption[] {
  const fromRoutes = routes.flatMap((route) => [
    toOption(route.originCode, route.originCity),
    toOption(route.destinationCode, route.destinationCity),
  ]);
  const all = [...allAirports.map((a) => toOption(a.code, a.city)), ...fromRoutes];
  return all.filter((option, index) => all.findIndex((o) => o.code === option.code) === index);
}

/**
 * Suggestions for "To": the popular sectors from this origin first (Gulf
 * routes from Mumbai), then every other airport.
 */
export function destinationOptions(originCode: string | undefined, options: readonly AirportOption[]): AirportOption[] {
  const popular = (originCode && popularSectors[originCode]) || [];
  const first = popular.flatMap((code) => options.filter((o) => o.code === code));
  return [...first, ...options.filter((o) => !popular.includes(o.code))];
}

/** "Bali (Denpasar)" → ["bali (denpasar)", "bali", "denpasar"], so any of them finds it. */
function cityNames(city: string): string[] {
  const lower = city.toLowerCase();
  const [, outside, inside] = lower.match(/^(.*?)\s*\((.*)\)$/) ?? [];
  return outside ? [lower, outside, inside] : [lower];
}

/** "Mumbai (BOM)", "BOM", "bom", "mumbai" or "qassim" → the matching option. */
export function resolveAirport(input: string, options: readonly AirportOption[]): AirportOption | null {
  const value = input.trim();
  if (!value) return null;

  const fromLabel = value.match(/\(([A-Za-z]{3})\)\s*$/)?.[1];
  const code = (fromLabel ?? (/^[A-Za-z]{3}$/.test(value) ? value : "")).toUpperCase();
  if (code) return options.find((o) => o.code === code) ?? toOption(code, code);

  const lower = value.toLowerCase();
  return options.find((o) => cityNames(o.city).includes(lower)) ?? null;
}

/** The text the From/To box shows for a code. */
export function labelFor(code: string, options: readonly AirportOption[]): string {
  return options.find((o) => o.code === code)?.label ?? code;
}

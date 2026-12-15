import type { PackageEnquirySummary } from "@/components/packages/PackageEnquiryModal";

/** What a search panel hands back: the enquiry summary, minus the open timestamp. */
export type SearchSummary = Omit<PackageEnquirySummary, "openedAt">;

export type SearchPanelProps = {
  /** Destination names for the select lists, from the live destinations table. */
  destinations: readonly string[];
  onSearch: (summary: SearchSummary) => void;
};

/** Shared defaults for a search lead: no price, INR, a "search" slug. */
export const SEARCH_DEFAULTS = {
  estTotal: 0,
  estTotalLabel: "",
  showPrice: false,
  currency: "INR",
  slug: "home-search",
} as const;

/** Pulls "BOM" out of "Mumbai (BOM)". Returns "" when there is no code. */
export function airportCode(label: string): string {
  const match = label.match(/\(([A-Z]{3})\)\s*$/);
  return match ? match[1] : "";
}

export { todayIndiaISO as todayISO, addDaysISO } from "@/lib/flights/dates";

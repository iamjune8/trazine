import Link from "next/link";
import { cn } from "@/lib/utils";
import { addDaysISO, formatShortDate } from "@/lib/flights/dates";
import { formatInr } from "@/lib/flights/format";
import { flightSearchHref, type FlightSearch } from "@/lib/flights/params";
import type { DateFare } from "@/lib/flights/types";

/**
 * Seven days around the searched date, each with its cheapest fare. Days
 * with no seats are shown but not linked, so it's obvious where seats are.
 */
export function DateStrip({
  search,
  fares,
  today,
}: {
  search: FlightSearch;
  fares: readonly DateFare[];
  today: string;
}) {
  const days = [-3, -2, -1, 0, 1, 2, 3]
    .map((offset) => addDaysISO(search.date, offset))
    .filter((date) => date >= today);
  const lowest = new Map(fares.map((fare) => [fare.date, fare.lowestFareInr]));

  return (
    <nav aria-label="Nearby dates" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-2 sm:grid sm:min-w-0 sm:grid-cols-7">
        {days.map((date) => {
          const fare = lowest.get(date);
          const current = date === search.date;
          const content = (
            <>
              <span className="block text-xs font-medium">{formatShortDate(date)}</span>
              <span className={cn("mt-0.5 block text-sm font-semibold", fare ? "" : "font-normal")}>
                {fare ? formatInr(fare) : "No seats"}
              </span>
            </>
          );
          const base = "block min-w-[6.5rem] rounded-xl border px-3 py-2.5 text-center transition-colors";
          return (
            <li key={date}>
              {fare && !current ? (
                <Link
                  href={flightSearchHref({ ...search, date, return: search.return && search.return >= date ? search.return : undefined })}
                  className={cn(base, "border-line bg-paper text-ink hover:border-brass hover:bg-brass/15")}
                >
                  {content}
                </Link>
              ) : (
                <span
                  aria-current={current ? "date" : undefined}
                  className={cn(
                    base,
                    current ? "border-ink bg-ink text-brass-light" : "border-line bg-paper-2 text-ink-3",
                  )}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

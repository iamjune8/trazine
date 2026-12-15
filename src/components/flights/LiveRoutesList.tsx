import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { formatInr } from "@/lib/flights/format";
import { formatShortDate } from "@/lib/flights/dates";
import { flightSearchHref } from "@/lib/flights/params";
import type { LiveRoute } from "@/lib/flights/types";

/** Every route with seats right now, each linking to its next date's results. */
export function LiveRoutesList({ routes, title }: { routes: readonly LiveRoute[]; title: string }) {
  if (routes.length === 0) return null;

  return (
    <section aria-label={title}>
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {routes.map((route) => (
          <li key={`${route.originCode}-${route.destinationCode}`}>
            <Link
              href={flightSearchHref({ from: route.originCode, to: route.destinationCode, date: route.nextDate })}
              className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-5 transition-[border-color,box-shadow] hover:border-brass hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.35)]"
            >
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-semibold text-ink">
                  {route.originCode}
                  <Icon name="plane" size={15} className="text-brass" />
                  {route.destinationCode}
                </p>
                <p className="truncate text-sm text-ink-3">
                  {route.originCity} to {route.destinationCity}
                </p>
                <p className="mt-1 text-xs text-ink-3">
                  Next: {formatShortDate(route.nextDate)} · {route.dates} date{route.dates === 1 ? "" : "s"}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs text-ink-3">from</p>
                <p className="text-xl font-bold text-ink">{formatInr(route.lowestFareInr)}</p>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brass-deep">
                  See flights
                  <Icon name="arrow-right" size={13} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

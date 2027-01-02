import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { flightSearchHref } from "@/lib/flights/params";
import { formatInr } from "@/lib/flights/format";
import type { LiveRoute } from "@/lib/flights/types";

type Item = { readonly icon: IconName; readonly text: string; readonly href: string };

/** Standing items: each repeats something the site already offers. */
const STANDING: readonly Item[] = [
  {
    icon: "plane",
    text: "Now in the flight search: Mumbai to Sharjah, Fujairah, Ras Al Khaimah, Riyadh, Jeddah, Dammam, Muscat and Qassim",
    href: "/flights",
  },
  { icon: "stamp", text: "Visa help: documents checked before you apply", href: "/services" },
  { icon: "receipt", text: "Holiday packages: an itemised quote within one working day", href: "/packages" },
];

/** The cheapest live fares, straight from the fares the team uploaded. */
function fareItems(routes: readonly LiveRoute[]): Item[] {
  return routes.slice(0, 3).map((route) => ({
    icon: "sparkle",
    text: `${route.originCity} → ${route.destinationCity} fares from ${formatInr(route.lowestFareInr)}`,
    href: flightSearchHref({ from: route.originCode, to: route.destinationCode, date: route.nextDate }),
  }));
}

/**
 * "What's new" ticker under the hero. The items scroll sideways and pause on
 * hover or keyboard focus; with reduced motion they sit still and the strip
 * scrolls by hand instead.
 */
export function WhatsNew({ routes }: { routes: readonly LiveRoute[] }) {
  const items = [...fareItems(routes), ...STANDING];
  const looped = [...items, ...items];

  return (
    <section aria-label="What's new" className="bg-paper py-4 sm:py-5">
      <div className="mx-auto w-full max-w-[84rem] px-4 sm:px-8 lg:px-12">
        <div className="flex items-center overflow-hidden rounded-full border border-brass/50 bg-brass/10">
          <p className="z-10 flex shrink-0 items-center gap-2 self-stretch rounded-full bg-brass px-4 text-[0.8125rem] font-extrabold uppercase tracking-[0.04em] text-ink sm:px-6 sm:text-sm">
            <Icon name="sparkle" size={16} />
            What&apos;s new
          </p>
          <div className="marquee-viewport min-w-0 flex-1 overflow-hidden motion-reduce:overflow-x-auto">
            <ul className="marquee-track flex w-max py-3">
              {looped.map((item, index) => {
                const copy = index >= items.length;
                // Not built from the link: Google reads "/packages-2" in the
                // page data as an address and reports it as a 404.
                return (
                  <li key={index} aria-hidden={copy || undefined} className={copy ? "motion-reduce:hidden" : undefined}>
                    <Link
                      href={item.href}
                      tabIndex={copy ? -1 : undefined}
                      className="inline-flex items-center gap-2 whitespace-nowrap pl-6 pr-4 text-[0.9375rem] font-semibold text-ink transition-colors hover:text-navy"
                    >
                      <Icon name={item.icon} size={16} className="text-navy" />
                      {item.text}
                      <span className="pl-4 text-ink-3/60" aria-hidden="true">
                        |
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

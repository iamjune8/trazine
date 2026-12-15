"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { useEnquiryDialog } from "@/components/enquiry/useEnquiryDialog";
import type { LiveRoute } from "@/lib/flights/types";
import { PackageSearch } from "./PackageSearch";
import { FlightSearch } from "./FlightSearch";
import { VisaSearch } from "./VisaSearch";
import { CoverSearch } from "./CoverSearch";
import type { SearchSummary } from "./types";

type TabId = "packages" | "flights" | "visa" | "cover";

const TABS: readonly { id: TabId; label: string; short: string; icon: IconName }[] = [
  { id: "packages", label: "Holiday Packages", short: "Packages", icon: "suitcase" },
  { id: "flights", label: "Flights", short: "Flights", icon: "plane" },
  { id: "visa", label: "Visa", short: "Visa", icon: "stamp" },
  { id: "cover", label: "Insurance & Forex", short: "Insurance", icon: "shield" },
];

/**
 * The homepage search bar. One white card with a tab row on top, the way the
 * big Indian booking sites lay it out, so visitors know at once what to do.
 * Flights go to the live fare results on /flights; the other tabs end in a
 * short enquiry (name, phone, email) with the search already filled in,
 * which a consultant follows up.
 */
export function HeroSearch({
  destinations,
  flightRoutes,
}: {
  destinations: readonly string[];
  flightRoutes: readonly LiveRoute[];
}) {
  const baseId = useId();
  const [active, setActive] = useState<TabId>("packages");
  const { openEnquiry, dialog } = useEnquiryDialog();

  function handleSearch(next: SearchSummary) {
    trackEvent("search_submit", { service: active, search: next.packageName });
    openEnquiry(next);
  }

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length];
    setActive(next.id);
    document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
  }

  const panelProps = { destinations, onSearch: handleSearch };

  return (
    <div className="relative">
      <div
        role="tablist"
        aria-label="What would you like to book?"
        className="relative z-10 mx-auto -mb-6 grid w-[calc(100%-1rem)] grid-cols-4 rounded-2xl bg-paper px-1 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.55)] sm:flex sm:w-fit sm:px-4"
      >
        {TABS.map((tab, index) => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(event) => onTabKey(event, index)}
              className={cn(
                "relative flex min-w-0 cursor-pointer flex-col items-center gap-1.5 px-1 pb-3.5 pt-4 text-center transition-colors duration-200 sm:min-w-[7.5rem] sm:shrink-0 sm:px-5",
                selected ? "text-brass-deep" : "text-ink-2 hover:text-ink",
              )}
            >
              <Icon name={tab.icon} size={24} className={selected ? "text-brass" : "text-ink-3"} />
              <span className="whitespace-nowrap text-[0.8125rem] font-semibold sm:hidden">{tab.short}</span>
              <span className="hidden whitespace-nowrap text-sm font-semibold sm:inline">{tab.label}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-3 bottom-0 h-[3px] rounded-full bg-brass transition-opacity duration-200",
                  selected ? "opacity-100" : "opacity-0",
                )}
              />
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="rounded-3xl bg-paper px-4 pb-2 pt-12 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.6)] sm:px-6 lg:px-8"
      >
        {active === "packages" ? <PackageSearch {...panelProps} /> : null}
        {active === "flights" ? <FlightSearch routes={flightRoutes} /> : null}
        {active === "visa" ? <VisaSearch {...panelProps} /> : null}
        {active === "cover" ? <CoverSearch {...panelProps} /> : null}
      </div>

      {dialog}
    </div>
  );
}

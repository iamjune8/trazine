"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { useEnquiryDialog } from "@/components/enquiry/useEnquiryDialog";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import type { LiveRoute } from "@/lib/flights/types";
import { PackageSearch } from "./PackageSearch";
import { FlightSearch } from "./FlightSearch";
import { VisaSearch } from "./VisaSearch";
import { CoverSearch } from "./CoverSearch";
import type { SearchSummary } from "./types";

type TabId = "packages" | "flights" | "visa" | "cover";

const TABS: readonly { id: TabId; label: string; short: string; icon: IconName }[] = [
  { id: "flights", label: "Flights", short: "Flights", icon: "plane" },
  { id: "packages", label: "Holiday Packages", short: "Packages", icon: "suitcase" },
  { id: "visa", label: "Visa", short: "Visa", icon: "stamp" },
  { id: "cover", label: "Insurance & Forex", short: "Insurance", icon: "shield" },
];

/**
 * The homepage search card. A tab pill above a white card, the way the big
 * Indian booking sites lay it out, so visitors know at once what to do.
 * Flights go to the live fare results on /flights; the other tabs end in a
 * short enquiry (name, phone, email) with the search already filled in,
 * which our team follows up. The tab bar and group button sit on the hero
 * photo, so they are frosted glass; the card below is solid white.
 */
export function HeroSearch({
  destinations,
  flightRoutes,
}: {
  destinations: readonly string[];
  flightRoutes: readonly LiveRoute[];
}) {
  const baseId = useId();
  const [active, setActive] = useState<TabId>("flights");
  const { openEnquiry, dialog } = useEnquiryDialog();
  const { open: openGroupEnquiry } = useEnquiry();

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="What would you like to book?"
          className="grid w-full grid-cols-4 gap-1 rounded-2xl bg-paper/90 p-1.5 shadow-[0_18px_40px_-18px_rgba(4,10,40,0.75)] ring-1 ring-white/60 backdrop-blur-md sm:flex sm:w-auto sm:rounded-full"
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
                  "flex min-h-[48px] min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-center transition-colors duration-200 sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 2xl:px-5",
                  selected
                    ? "bg-brass text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_6px_14px_-6px_rgba(176,128,0,0.8)]"
                    : "text-ink hover:bg-navy-soft hover:text-navy",
                )}
              >
                <Icon name={tab.icon} size={20} className={selected ? "text-ink" : "text-navy"} />
                <span className="whitespace-nowrap text-[0.8125rem] font-bold sm:hidden">{tab.short}</span>
                <span className="hidden whitespace-nowrap text-[0.9375rem] font-bold sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => openGroupEnquiry({ source: "hero-group" })}
          className="hidden cursor-pointer items-center gap-2.5 rounded-full bg-paper/15 py-1.5 pl-4 pr-1.5 text-[0.9375rem] font-bold text-paper ring-1 ring-white/30 backdrop-blur-md transition-colors hover:bg-paper/25 xl:inline-flex"
        >
          <Icon name="users" size={18} />
          Travelling as a group of 10 or more?
          <span className="rounded-full bg-brass px-3.5 py-1.5 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">Ask for a group quote</span>
        </button>
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="search-card mt-4 rounded-3xl p-4 sm:p-6 lg:p-7"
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

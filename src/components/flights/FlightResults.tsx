"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics";
import { formatInr } from "@/lib/flights/format";
import { flightBookingHref } from "@/lib/flights/params";
import { formatShortDate } from "@/lib/flights/dates";
import {
  EMPTY_FILTERS,
  airlinesIn,
  filterAndSort,
  type FlightFilters,
  type SortKey,
} from "@/lib/flights/filter";
import type { FlightFare } from "@/lib/flights/types";
import type { Travellers } from "@/data/searchOptions";
import { FlightCard } from "./FlightCard";
import { FlightFiltersPanel } from "./FlightFiltersPanel";

const SORTS: readonly { id: SortKey; label: string }[] = [
  { id: "cheapest", label: "Cheapest" },
  { id: "earliest", label: "Earliest" },
  { id: "fastest", label: "Fastest" },
];

type Leg = { title: string; date: string; fares: readonly FlightFare[] };

/**
 * Filterable, sortable results. One way: "Book" goes straight to the
 * passenger details page. Round trip: pick one flight each way, then book
 * both from the bar that pins to the bottom of the screen.
 */
export function FlightResults({
  outbound,
  inbound,
  travellers,
}: {
  outbound: Leg;
  inbound: Leg | null;
  travellers: Travellers;
}) {
  const [filters, setFilters] = useState<FlightFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortKey>("cheapest");
  const [showFilters, setShowFilters] = useState(false);
  const [outboundId, setOutboundId] = useState<string | null>(null);
  const [inboundId, setInboundId] = useState<string | null>(null);
  const router = useRouter();

  const airlines = useMemo(
    () => airlinesIn([...outbound.fares, ...(inbound?.fares ?? [])]),
    [outbound.fares, inbound?.fares],
  );
  const shownOut = filterAndSort(outbound.fares, filters, sort);
  const shownIn = inbound ? filterAndSort(inbound.fares, filters, sort) : [];
  const roundTrip = inbound !== null && inbound.fares.length > 0;

  const chosenOut = outbound.fares.find((fare) => fare.id === outboundId) ?? null;
  const chosenIn = inbound?.fares.find((fare) => fare.id === inboundId) ?? null;
  const pax = travellers.adults + travellers.children;

  function book(legs: readonly FlightFare[]) {
    trackEvent("flight_book_click", {
      route: `${legs[0].originCode}-${legs[0].destinationCode}`,
      legs: legs.length,
      value: legs.reduce((sum, leg) => sum + leg.fareInr, 0) * pax,
    });
    router.push(
      flightBookingHref({
        outboundFareId: legs[0].id,
        returnFareId: legs[1]?.id ?? null,
        adults: travellers.adults,
        children: travellers.children,
      }),
    );
  }

  function renderLeg(leg: Leg, shown: readonly FlightFare[], chosenId: string | null, choose: (id: string | null) => void) {
    return (
      <section aria-label={leg.title} className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-ink">
            {leg.title} <span className="font-normal text-ink-3">· {formatShortDate(leg.date)}</span>
          </h2>
          <p className="text-sm text-ink-3">
            {shown.length} of {leg.fares.length} flight{leg.fares.length === 1 ? "" : "s"} with seats
          </p>
        </div>
        {leg.fares.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-2 bg-paper p-6 text-sm text-ink-2">
            No discounted seats on this date. Book the outbound flight and we&rsquo;ll quote the return
            for you.
          </p>
        ) : shown.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-2 bg-paper p-6 text-sm text-ink-2">
            No flights match these filters.{" "}
            <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className="cursor-pointer font-medium text-brass-deep underline">
              Reset filters
            </button>
          </p>
        ) : (
          shown.map((fare) =>
            roundTrip ? (
              <FlightCard
                key={fare.id}
                fare={fare}
                actionLabel={chosenId === fare.id ? "Selected" : "Select"}
                selected={chosenId === fare.id}
                onAction={() => choose(chosenId === fare.id ? null : fare.id)}
              />
            ) : (
              <FlightCard key={fare.id} fare={fare} actionLabel="Book" onAction={() => book([fare])} />
            ),
          )
        )}
      </section>
    );
  }

  const readyLegs = roundTrip ? [chosenOut, chosenIn].filter((leg): leg is FlightFare => leg !== null) : [];
  const total = readyLegs.reduce((sum, leg) => sum + leg.fareInr, 0) * pax;

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_1fr] lg:gap-8">
      <div>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-expanded={showFilters}
          className="mb-4 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-line-2 bg-paper text-sm font-semibold text-ink lg:hidden"
        >
          <Icon name="grid" size={16} />
          {showFilters ? "Hide filters" : "Filters"}
        </button>
        <div className={cn("lg:sticky lg:top-28 lg:block", showFilters ? "block" : "hidden")}>
          <FlightFiltersPanel filters={filters} onChange={setFilters} airlines={airlines} />
        </div>
      </div>

      <div className={cn("space-y-10", roundTrip && readyLegs.length > 0 && "pb-28")}>
        <div role="group" aria-label="Sort flights" className="flex w-full rounded-full border border-line-2 bg-paper p-1 sm:w-fit">
          {SORTS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={sort === option.id}
              onClick={() => setSort(option.id)}
              className={cn(
                "min-h-[40px] flex-1 cursor-pointer rounded-full px-5 text-sm font-semibold transition-colors sm:flex-none",
                sort === option.id ? "bg-ink text-brass-light" : "text-ink-2 hover:text-ink",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {renderLeg(outbound, shownOut, outboundId, setOutboundId)}
        {inbound ? renderLeg(inbound, shownIn, inboundId, setInboundId) : null}
      </div>

      {roundTrip && readyLegs.length > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-dark bg-ink text-paper">
          <div className="mx-auto flex max-w-[84rem] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-8">
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate">
                <span className="text-paper/60">Outbound </span>
                {chosenOut ? `${chosenOut.flightNumber} · ${chosenOut.departTime}` : "choose a flight"}
              </p>
              <p className="truncate">
                <span className="text-paper/60">Return </span>
                {chosenIn ? `${chosenIn.flightNumber} · ${chosenIn.departTime}` : "choose a flight"}
              </p>
            </div>
            <p className="text-right">
              <span className="block text-xs text-paper/60">{pax} traveller{pax === 1 ? "" : "s"}, both ways</span>
              <span className="text-xl font-bold text-brass-light">{formatInr(total)}</span>
            </p>
            <button
              type="button"
              disabled={!chosenOut || !chosenIn}
              onClick={() => chosenOut && chosenIn && book([chosenOut, chosenIn])}
              className="min-h-[48px] cursor-pointer rounded-full bg-brass px-7 text-sm font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-brass-light disabled:cursor-not-allowed disabled:opacity-50"
            >
              Book both
            </button>
          </div>
        </div>
      ) : null}

    </div>
  );
}

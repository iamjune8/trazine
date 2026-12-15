"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cabinClasses, weekdayOf, type Travellers } from "@/data/searchOptions";
import { trackEvent } from "@/lib/analytics";
import { flightSearchHref } from "@/lib/flights/params";
import { formatInr } from "@/lib/flights/format";
import type { LiveRoute } from "@/lib/flights/types";
import {
  CellRow,
  ChoicePills,
  DateCell,
  SearchButton,
  SelectCell,
  TextCell,
  TravellersCell,
} from "./SearchFields";
import { addDaysISO, todayISO } from "./types";
import { airportOptions, destinationOptions, resolveAirport, labelFor } from "./airports";

const TRIP_TYPES = ["One way", "Round trip"] as const;
type TripType = (typeof TRIP_TYPES)[number];

export type FlightSearchInitial = {
  readonly from: string;
  readonly to: string;
  readonly date: string;
  readonly return?: string;
  readonly adults: number;
  readonly children: number;
  readonly cabin: string;
};

/**
 * Flight search. "Search flights" opens /flights, which lists only the
 * agency's discounted seats that match. With no `initial` search, the form
 * starts on the cheapest route that has seats, so a first click shows fares.
 */
export function FlightSearch({
  routes = [],
  initial,
  submitLabel = "Search flights",
}: {
  routes?: readonly LiveRoute[];
  initial?: FlightSearchInitial;
  submitLabel?: string;
}) {
  const router = useRouter();
  const today = useMemo(() => todayISO(), []);
  const options = useMemo(() => airportOptions(routes), [routes]);
  const starter = routes[0];

  const [tripType, setTripType] = useState<TripType>(initial?.return ? "Round trip" : "One way");
  const [from, setFrom] = useState(() => labelFor(initial?.from ?? starter?.originCode ?? "BOM", options));
  const [to, setTo] = useState(() => labelFor(initial?.to ?? starter?.destinationCode ?? "DXB", options));
  const [depart, setDepart] = useState(
    () => initial?.date ?? starter?.nextDate ?? addDaysISO(today, 14),
  );
  const [returnDate, setReturnDate] = useState(() => initial?.return ?? addDaysISO(depart, 5));
  const [travellers, setTravellers] = useState<Travellers>({
    adults: initial?.adults ?? 1,
    children: initial?.children ?? 0,
  });
  const [cabin, setCabin] = useState<string>(initial?.cabin ?? cabinClasses[0]);
  const [error, setError] = useState<string | null>(null);
  const toSuggestions = useMemo(
    () => destinationOptions(resolveAirport(from, options)?.code, options).map((option) => option.label),
    [from, options],
  );

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const origin = resolveAirport(from, options);
    const destination = resolveAirport(to, options);
    if (!origin || !destination) {
      return setError("Pick each city from the list, or type its 3-letter airport code.");
    }
    if (origin.code === destination.code) return setError("The two cities are the same.");
    if (!depart || depart < today) return setError("Pick a departure date from today on.");
    const roundTrip = tripType === "Round trip";
    if (roundTrip && (!returnDate || returnDate < depart)) {
      return setError("The return date is before the departure date.");
    }
    setError(null);

    trackEvent("search_submit", { service: "flights", search: `${origin.code}-${destination.code}` });
    router.push(
      flightSearchHref({
        from: origin.code,
        to: destination.code,
        date: depart,
        return: roundTrip ? returnDate : undefined,
        adults: travellers.adults,
        children: travellers.children,
        cabin,
      }),
    );
  }

  return (
    <form onSubmit={submit} aria-label="Search flights">
      <ChoicePills name="Trip type" options={TRIP_TYPES} value={tripType} onChange={setTripType} />

      <CellRow className="relative mt-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1.5fr_1fr_1fr_0.85fr_0.95fr] lg:divide-x lg:divide-line">
        <TextCell
          label="From"
          value={from}
          onChange={setFrom}
          suggestions={options.map((option) => option.label)}
          placeholder="City or airport"
          hint="Departure city"
          className="sm:border-b sm:border-line lg:border-b-0"
        />
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label="Swap from and to"
            className="absolute -top-5 right-5 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line-2 bg-paper text-ink shadow-sm transition-colors hover:border-brass hover:bg-brass sm:-left-5 sm:right-auto sm:top-1/2 sm:-translate-y-1/2"
          >
            <Icon name="swap" size={18} />
          </button>
          <TextCell
            label="To"
            value={to}
            onChange={setTo}
            suggestions={toSuggestions}
            placeholder="City or airport"
            hint="Arrival city"
            className="sm:border-b sm:border-line sm:pl-8 lg:border-b-0"
          />
        </div>
        <DateCell label="Departure" value={depart} min={today} onChange={setDepart} hint={weekdayOf(depart)} />
        {tripType === "Round trip" ? (
          <DateCell
            label="Return"
            value={returnDate}
            min={depart || today}
            onChange={setReturnDate}
            hint={weekdayOf(returnDate)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setTripType("Round trip")}
            className="flex min-h-[76px] cursor-pointer flex-col justify-center gap-1 px-4 py-3 text-left transition-colors hover:bg-paper-2 sm:min-h-[104px] sm:px-5 sm:py-4"
          >
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink-3">Return</span>
            <span className="text-sm leading-snug text-ink-3">Tap to add a return date</span>
          </button>
        )}
        <TravellersCell value={travellers} onChange={setTravellers} />
        <SelectCell label="Cabin class" value={cabin} options={cabinClasses} onChange={setCabin} hint="Seat class" />
      </CellRow>

      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      ) : routes.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-1 inline-flex items-center gap-1.5 font-medium text-ink">
            <Icon name="sparkle" size={15} className="text-brass" />
            Special fares on
          </span>
          {routes.slice(0, 4).map((route) => (
            <Link
              key={`${route.originCode}-${route.destinationCode}`}
              href={flightSearchHref({ from: route.originCode, to: route.destinationCode, date: route.nextDate })}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-line-2 px-3 text-ink-2 transition-colors hover:border-brass hover:bg-brass/15 hover:text-ink"
            >
              {route.originCode} → {route.destinationCode}
              <span className="text-ink-3">from</span>
              <span className="font-semibold text-ink">{formatInr(route.lowestFareInr)}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-4 inline-flex items-center gap-2 text-sm text-ink-2">
          <Icon name="check" size={16} className="text-brass" />
          Only flights with seats left are shown
        </p>
      )}

      <SearchButton>{submitLabel}</SearchButton>
    </form>
  );
}

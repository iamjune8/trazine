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
  submitLabel = "Search",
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

      <CellRow className="relative mt-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)] xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.15fr)_auto]">
        <TextCell
          label="From"
          value={from}
          onChange={setFrom}
          suggestions={options.map((option) => option.label)}
          placeholder="City or airport"
          hint="Departure city"
        />
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            aria-label="Swap from and to"
            className="absolute -top-[1.875rem] right-5 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-4 border-paper bg-brass text-ink shadow-[0_6px_16px_-6px_rgba(176,128,0,0.8)] transition-[transform,background-color] duration-200 hover:bg-brass-light active:scale-95 sm:-left-7 sm:right-auto sm:top-1/2 sm:-translate-y-1/2"
          >
            <Icon name="swap" size={16} />
          </button>
          <TextCell
            label="To"
            value={to}
            onChange={setTo}
            suggestions={toSuggestions}
            placeholder="City or airport"
            hint="Arrival city"
            className="sm:pl-6"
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
            className="relative flex min-h-[74px] cursor-pointer flex-col justify-center rounded-xl border border-dashed border-line-2 px-4 pb-2.5 pt-3.5 text-left transition-colors hover:border-navy hover:bg-navy-soft/50 sm:min-h-[96px] sm:px-5"
          >
            <span className="absolute -top-2.5 left-3 bg-paper px-1.5 text-[0.8125rem] font-semibold leading-5 text-ink-2">
              Return
            </span>
            <span className="text-[0.9375rem] font-semibold leading-snug text-ink-3">Tap to add a return date</span>
          </button>
        )}
        <TravellersCell
          value={travellers}
          onChange={setTravellers}
          cabin={{ value: cabin, options: cabinClasses, onChange: setCabin }}
          className="sm:col-span-2 lg:col-span-1"
        />
        <SearchButton className="sm:col-span-2 lg:col-span-5 xl:col-span-1 xl:w-40">{submitLabel}</SearchButton>
      </CellRow>

      {error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-danger">
          {error}
        </p>
      ) : routes.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-2xl bg-gradient-to-r from-success/10 via-navy-soft to-paper px-4 py-3">
          <div className="mr-2 leading-tight">
            <span className="inline-block rounded-md bg-navy px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-[0.06em] text-paper">
              Seats left
            </span>
            <p className="mt-1 font-extrabold text-ink">Special fares</p>
          </div>
          {routes.slice(0, 4).map((route) => (
            <Link
              key={`${route.originCode}-${route.destinationCode}`}
              href={flightSearchHref({ from: route.originCode, to: route.destinationCode, date: route.nextDate })}
              className="inline-flex min-h-[48px] flex-col justify-center rounded-xl border border-line bg-paper px-3.5 py-1.5 leading-tight transition-colors hover:border-navy hover:shadow-[0_8px_20px_-12px_rgba(20,42,140,0.6)]"
            >
              <span className="text-sm font-bold text-ink">
                {route.originCode} → {route.destinationCode}
              </span>
              <span className="text-[0.8125rem] text-ink-3">
                from <span className="font-bold text-success">{formatInr(route.lowestFareInr)}</span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ink-2">
          <Icon name="check" size={16} className="text-navy" />
          Only flights with seats left are shown
        </p>
      )}
    </form>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import {
  indianAirports,
  airportLabel,
  tripStyles,
  upcomingMonths,
  travellersLabel,
  type Travellers,
} from "@/data/searchOptions";
import { CellRow, SearchButton, SelectCell, TravellersCell } from "./SearchFields";
import { SEARCH_DEFAULTS, airportCode, type SearchPanelProps } from "./types";

const UNDECIDED = "Not sure yet, suggest one";

export function PackageSearch({ destinations, onSearch }: SearchPanelProps) {
  const months = useMemo(() => upcomingMonths(12), []);
  const fromOptions = useMemo(() => indianAirports.map(airportLabel), []);

  const [destination, setDestination] = useState(destinations[0] ?? UNDECIDED);
  const [from, setFrom] = useState(fromOptions[0]);
  const [month, setMonth] = useState(months[1] ?? months[0]);
  const [travellers, setTravellers] = useState<Travellers>({ adults: 2, children: 0 });
  const [style, setStyle] = useState<string>(tripStyles[0]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const place = destination === UNDECIDED ? "a destination you suggest" : destination;
    onSearch({
      ...SEARCH_DEFAULTS,
      packageName: `Holiday package: ${place}`,
      departureCode: airportCode(from),
      departureDateLabel: month,
      departureDateISO: "",
      pax: travellers.adults + travellers.children,
      heading: `Get your ${destination === UNDECIDED ? "holiday" : destination} package quote`,
      dateLabel: "Travel month",
      source: "home-search-packages",
      details: [
        `From: ${from}`,
        `Trip style: ${style}`,
        `Travellers: ${travellersLabel(travellers)}`,
      ],
      successText:
        "A consultant will call or email you within one working day with an itemised package for your dates.",
    });
  }

  return (
    <form onSubmit={submit} aria-label="Search holiday packages">
      <CellRow className="sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr] lg:divide-x lg:divide-line">
        <SelectCell
          label="Where to"
          value={destination}
          options={[...destinations, UNDECIDED]}
          onChange={setDestination}
          hint="Europe, Asia, the Gulf and Africa"
          className="sm:border-b sm:border-line lg:border-b-0"
        />
        <SelectCell
          label="Leaving from"
          value={from}
          options={fromOptions}
          onChange={setFrom}
          hint="Flights from your city"
          className="sm:border-b sm:border-line lg:border-b-0"
        />
        <SelectCell
          label="Travel month"
          value={month}
          options={months}
          onChange={setMonth}
          hint="Dates can be flexible"
        />
        <TravellersCell value={travellers} onChange={setTravellers} />
        <SelectCell
          label="Trip style"
          value={style}
          options={tripStyles}
          onChange={setStyle}
          hint="We tailor the hotels to it"
          className="sm:col-span-2 lg:col-span-1"
        />
      </CellRow>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-2">
        <span className="inline-flex items-center gap-2">
          <Icon name="check" size={16} className="text-brass" />
          Itemised quote within one working day
        </span>
        <Link
          href="/packages"
          className="link-underline inline-flex min-h-[40px] items-center gap-1.5 font-medium text-brass-deep"
        >
          Or browse ready packages
          <Icon name="arrow-right" size={15} />
        </Link>
      </div>

      <SearchButton>Get package quote</SearchButton>
    </form>
  );
}

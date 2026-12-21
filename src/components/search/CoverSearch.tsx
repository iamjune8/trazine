"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import {
  coverNeeds,
  formatTravelDate,
  travellersLabel,
  weekdayOf,
  type Travellers,
} from "@/data/searchOptions";
import { CellRow, ChoicePills, DateCell, SearchButton, SelectCell, TravellersCell } from "./SearchFields";
import { SEARCH_DEFAULTS, addDaysISO, todayISO, type SearchPanelProps } from "./types";

type CoverNeed = (typeof coverNeeds)[number];

/** Travel insurance and forex, the two things people sort out last. */
export function CoverSearch({ destinations, onSearch }: SearchPanelProps) {
  const today = useMemo(() => todayISO(), []);
  const places = useMemo(() => [...destinations, "Another country"], [destinations]);

  const [need, setNeed] = useState<CoverNeed>("Both");
  const [place, setPlace] = useState(places[0]);
  const [depart, setDepart] = useState(() => addDaysISO(today, 21));
  const [back, setBack] = useState(() => addDaysISO(today, 28));
  const [travellers, setTravellers] = useState<Travellers>({ adults: 2, children: 0 });

  function submit(event: React.FormEvent) {
    event.preventDefault();
    onSearch({
      ...SEARCH_DEFAULTS,
      packageName: `${need}: ${place}`,
      departureCode: "",
      departureDateLabel: formatTravelDate(depart),
      departureDateISO: depart,
      pax: travellers.adults + travellers.children,
      heading: need === "Both" ? "Get insurance and forex sorted" : `Get a ${need.toLowerCase()} quote`,
      dateLabel: "Leaving on",
      source: "home-search-cover",
      details: [
        back ? `Back on: ${formatTravelDate(back)}` : "",
        `Travellers: ${travellersLabel(travellers)}`,
      ].filter(Boolean),
      successText: "A consultant will call or email you within one working day with the options and the rates.",
    });
  }

  return (
    <form onSubmit={submit} aria-label="Travel insurance and forex">
      <ChoicePills name="What you need" options={coverNeeds} value={need} onChange={setNeed} />

      <CellRow className="mt-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto]">
        <SelectCell
          label="Travelling to"
          value={place}
          options={places}
          onChange={setPlace}
          hint="Schengen cover meets the €30,000 rule"
        />
        <DateCell
          label="Leaving on"
          value={depart}
          min={today}
          onChange={setDepart}
          hint={weekdayOf(depart)}
        />
        <DateCell label="Back on" value={back} min={depart || today} onChange={setBack} hint={weekdayOf(back)} />
        <TravellersCell value={travellers} onChange={setTravellers} />
        <SearchButton className="sm:col-span-2 lg:col-span-1 lg:min-h-[96px] lg:w-36">Get quote</SearchButton>
      </CellRow>

      <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink-2">
        <Icon name="check" size={16} className="text-navy" />
        Cover and currency arranged with the rest of your trip
      </p>
    </form>
  );
}

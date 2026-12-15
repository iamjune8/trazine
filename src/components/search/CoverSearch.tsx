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

      <CellRow className="mt-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:divide-x lg:divide-line">
        <SelectCell
          label="Travelling to"
          value={place}
          options={places}
          onChange={setPlace}
          hint="Schengen cover meets the €30,000 rule"
          className="sm:border-b sm:border-line lg:border-b-0"
        />
        <DateCell
          label="Leaving on"
          value={depart}
          min={today}
          onChange={setDepart}
          hint={weekdayOf(depart)}
          className="sm:border-b sm:border-line lg:border-b-0"
        />
        <DateCell label="Back on" value={back} min={depart || today} onChange={setBack} hint={weekdayOf(back)} />
        <TravellersCell value={travellers} onChange={setTravellers} />
      </CellRow>

      <p className="mt-4 inline-flex items-center gap-2 text-sm text-ink-2">
        <Icon name="check" size={16} className="text-brass" />
        Cover and currency arranged with the rest of your trip
      </p>

      <SearchButton>Get a quote</SearchButton>
    </form>
  );
}

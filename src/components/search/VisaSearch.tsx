"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import {
  travellersLabel,
  upcomingMonths,
  visaPurposes,
  type Travellers,
} from "@/data/searchOptions";
import { CellRow, SearchButton, SelectCell, TravellersCell } from "./SearchFields";
import { SEARCH_DEFAULTS, type SearchPanelProps } from "./types";

const SCHENGEN = "Schengen (Europe)";

export function VisaSearch({ destinations, onSearch }: SearchPanelProps) {
  const months = useMemo(() => upcomingMonths(12), []);
  const countries = useMemo(
    () => [SCHENGEN, ...destinations.filter((name) => name !== "Europe"), "Another country"],
    [destinations],
  );

  const [country, setCountry] = useState(countries[0]);
  const [month, setMonth] = useState(months[1] ?? months[0]);
  const [travellers, setTravellers] = useState<Travellers>({ adults: 2, children: 0 });
  const [purpose, setPurpose] = useState<string>(visaPurposes[0]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    onSearch({
      ...SEARCH_DEFAULTS,
      packageName: `Visa: ${country}`,
      departureCode: "",
      departureDateLabel: month,
      departureDateISO: "",
      pax: travellers.adults + travellers.children,
      heading: `Get help with your ${country} visa`,
      dateLabel: "Travel month",
      source: "home-search-visa",
      details: [`Purpose: ${purpose}`, `Applicants: ${travellersLabel(travellers)}`],
      successText:
        "A visa consultant will call or email you within one working day with the document list and the next steps.",
    });
  }

  return (
    <form onSubmit={submit} aria-label="Visa assistance">
      <CellRow className="sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:divide-x lg:divide-line">
        <SelectCell
          label="Visa for"
          value={country}
          options={countries}
          onChange={setCountry}
          hint="For Indian passport holders"
          className="sm:border-b sm:border-line lg:border-b-0"
        />
        <SelectCell
          label="Travel month"
          value={month}
          options={months}
          onChange={setMonth}
          hint="Apply early for Schengen"
          className="sm:border-b sm:border-line lg:border-b-0"
        />
        <TravellersCell value={travellers} onChange={setTravellers} hint="Number of applicants" />
        <SelectCell label="Purpose" value={purpose} options={visaPurposes} onChange={setPurpose} hint="Shapes the documents" />
      </CellRow>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-2">
        <span className="inline-flex items-center gap-2">
          <Icon name="check" size={16} className="text-brass" />
          Documents checked before you apply
        </span>
        <Link
          href="/guides/schengen-visa-from-india-guide"
          className="link-underline inline-flex min-h-[40px] items-center gap-1.5 font-medium text-brass-deep"
        >
          Read the Schengen visa guide
          <Icon name="arrow-right" size={15} />
        </Link>
      </div>

      <SearchButton>Get visa help</SearchButton>
    </form>
  );
}

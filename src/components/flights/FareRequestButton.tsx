"use client";

import { useEnquiryDialog } from "@/components/enquiry/useEnquiryDialog";
import { travellersLabel } from "@/data/searchOptions";
import { formatLongDate } from "@/lib/flights/dates";
import { trackEvent } from "@/lib/analytics";
import type { FlightSearch } from "@/lib/flights/params";

/**
 * "Ask us for a fare" when the route or date has no discounted seats: a
 * consultant quotes it from the airlines instead.
 */
export function FareRequestButton({
  search,
  fromLabel,
  toLabel,
}: {
  search: FlightSearch;
  fromLabel: string;
  toLabel: string;
}) {
  const { openEnquiry, dialog } = useEnquiryDialog();

  function open() {
    trackEvent("fare_request_click", { route: `${search.from}-${search.to}` });
    openEnquiry({
      packageName: `Flight fare request: ${search.from}-${search.to}`,
      departureCode: `${search.from}-${search.to}`,
      departureDateLabel: formatLongDate(search.date),
      departureDateISO: search.date,
      pax: search.adults + search.children,
      estTotal: 0,
      estTotalLabel: "",
      showPrice: false,
      currency: "INR",
      slug: "flights",
      heading: "Get a fare for this flight",
      dateLabel: "Departure",
      source: "flights-fare-request",
      details: [
        `Route: ${fromLabel} → ${toLabel}`,
        search.return ? `Return: ${formatLongDate(search.return)}` : "One way",
        `Travellers: ${travellersLabel({ adults: search.adults, children: search.children })} · ${search.cabin}`,
      ],
      successText:
        "A ticketing consultant will call or WhatsApp you with the fares on this route.",
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex min-h-[50px] cursor-pointer items-center justify-center rounded-full bg-brass px-7 text-sm font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-brass-light"
      >
        Ask us for a fare
      </button>
      {dialog}
    </>
  );
}

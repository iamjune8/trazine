import Link from "next/link";
import { Card } from "@/components/admin/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { SeatUploader } from "./SeatUploader";

export const dynamic = "force-dynamic";

const COLUMN_GROUPS = [
  {
    title: "Always",
    tone: "bg-brass text-ink",
    columns: "Date, Flight No, PNR, Seats",
    note: "Seats is what's left now; 0 marks it sold out.",
  },
  {
    title: "For a flight not saved yet",
    tone: "bg-brass-light text-ink",
    columns: "From, To (or Sector, e.g. BOM-DXB), Departs, Arrives, Fare",
    note: "Once a flight number is saved, its other dates need only the four columns above.",
  },
  {
    title: "Optional",
    tone: "bg-white/10 text-admin-text-2",
    columns: "Airline, Usual fare, Refundable, Baggage, Cabin, Traveller notes, Duration, Stops, Via",
    note: "Flight time and the +1 day are worked out on the usual routes.",
  },
] as const;

export default function UploadSeatsPage() {
  return (
    <div>
      <Link
        href="/admin/flights"
        className="inline-flex items-center gap-1.5 text-sm text-admin-text-3 transition-colors duration-200 hover:text-admin-text"
      >
        <Icon name="chevron-left" size={15} />
        All flight fares
      </Link>
      <h1 className="mt-4 text-2xl font-semibold text-admin-text sm:text-3xl">Upload seats from Excel</h1>
      <p className="mt-2 max-w-2xl text-sm text-admin-text-3">
        One row per PNR, flight and date. A row that matches a saved flight (same date, flight number and PNR)
        updates its seats; any other row adds the flight. PNRs stay in the admin and are never shown on the website.
      </p>

      <Card className="mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-medium text-admin-text">Columns the sheet can have</p>
          <a
            href="/templates/flight-seats-template.xlsx"
            download
            className="inline-flex items-center gap-2 rounded-xl border border-admin-border px-4 py-2 text-sm font-medium text-admin-text transition-colors hover:border-admin-violet/60"
          >
            <Icon name="download" size={16} />
            Download the template
          </a>
        </div>
        <ul className="mt-5 grid gap-4 lg:grid-cols-3">
          {COLUMN_GROUPS.map((group) => (
            <li key={group.title} className="rounded-xl border border-admin-border-soft p-4">
              <span className={`inline-block rounded-md px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-wider ${group.tone}`}>
                {group.title}
              </span>
              <p className="mt-3 text-sm text-admin-text">{group.columns}</p>
              <p className="mt-1 text-xs text-admin-text-3">{group.note}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-admin-text-3">
          Headings like &ldquo;Flight No.&rdquo;, &ldquo;Dep Date&rdquo; or &ldquo;Avl Seats&rdquo; from a supplier&rsquo;s
          sheet work too. Dates are read day first (05/01/2027 is 5 January). A Remarks column is ignored.
        </p>
      </Card>

      <SeatUploader />
    </div>
  );
}

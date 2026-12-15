import { Icon } from "@/components/ui/Icon";
import { formatInr } from "@/lib/flights/format";
import { paxTypeLabel } from "@/lib/flights/booking/rules";
import type { FlightTicket } from "@/lib/flights/booking/ticket";
import { formatLongDate, legLabel, travellersText } from "./format";
import type { TicketContact } from "./TicketDocument";

/**
 * What the ticket link shows before payment is confirmed (the request was
 * received) or after a cancellation. No PNR here: that only appears on the
 * confirmed ticket.
 */
export function TicketPending({ ticket, contact }: { ticket: FlightTicket; contact: TicketContact }) {
  const cancelled = ticket.status === "cancelled";

  return (
    <article className="mx-auto max-w-[44rem] rounded-2xl border border-line bg-paper p-6 shadow-sm sm:p-10">
      <span
        className={
          cancelled
            ? "flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger"
            : "flex h-12 w-12 items-center justify-center rounded-full bg-brass text-ink"
        }
      >
        <Icon name={cancelled ? "close" : "check"} size={22} />
      </span>
      <h1 className="font-display mt-5 text-[1.9rem] leading-tight text-ink">
        {cancelled ? "This booking was cancelled" : "Booking request received"}
      </h1>
      <p className="mt-2 text-ink-2">
        Booking reference <span className="font-mono font-semibold text-ink">{ticket.reference}</span>
      </p>

      {cancelled ? (
        <p className="mt-5 text-ink-2">
          If you weren&rsquo;t expecting this, call us on {contact.phone} or email {contact.email}.
        </p>
      ) : (
        <ol className="mt-6 space-y-3 rounded-xl bg-paper-2 p-5 text-sm text-ink-2">
          <li>
            <span className="font-semibold text-ink">1. We call you</span>
            {ticket.phoneLastDigits ? ` on the number ending ${ticket.phoneLastDigits}` : ""} to confirm the seats
            and the fare.
          </li>
          <li>
            <span className="font-semibold text-ink">2. You pay our team.</span> Nothing has been charged yet.
          </li>
          <li>
            <span className="font-semibold text-ink">3. Your ticket appears here</span>, with the airline PNR, and we
            email it to you. Bookmark this page: it is your private link.
          </li>
        </ol>
      )}

      <h2 className="mt-8 text-base font-semibold text-ink">Flights</h2>
      <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
        {ticket.legs.map((leg, index) => (
          <li key={`${leg.flightNumber}-${index}`} className="px-4 py-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-3">
              {legLabel(index, ticket.legs.length)} · {formatLongDate(leg.departDate)}
            </p>
            <p className="mt-1 font-semibold text-ink">
              {leg.originCity} ({leg.originCode}) → {leg.destinationCity} ({leg.destinationCode})
            </p>
            <p className="text-ink-2">
              {leg.airlineName} {leg.flightNumber} · {leg.departTime} – {leg.arriveTime}
              {leg.arriveDayOffset > 0 ? ` (+${leg.arriveDayOffset})` : ""}
            </p>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-base font-semibold text-ink">Travellers</h2>
      <ul className="mt-3 space-y-1 text-sm text-ink">
        {ticket.passengers.map((passenger, index) => (
          <li key={index}>
            {passenger.title} {passenger.firstName} {passenger.lastName}{" "}
            <span className="text-ink-3">· {paxTypeLabel(passenger.paxType)}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 flex justify-between border-t border-line pt-4 text-sm">
        <span className="text-ink-2">Total for {travellersText(ticket)}</span>
        <span className="font-semibold tabular-nums text-ink">{formatInr(ticket.totalInr)}</span>
      </p>

      <p className="mt-8 text-sm text-ink-3">
        Questions? Call {contact.phone} or email {contact.email}.
      </p>
    </article>
  );
}

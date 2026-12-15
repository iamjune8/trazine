import type { ReactNode } from "react";
import { formatDuration, formatInr, formatStops } from "@/lib/flights/format";
import { genderOfTitle, paxTypeLabel } from "@/lib/flights/booking/rules";
import type { FlightTicket, TicketLeg } from "@/lib/flights/booking/ticket";
import { arrivalDate, formatIssued, formatLongDate, legLabel } from "./format";

export type TicketContact = { readonly phone: string; readonly email: string; readonly address: string };

/**
 * The confirmed ticket, laid out like an airline e-ticket confirmation:
 * agency and airline PNR at the top, then flights, passengers, payment and
 * the travel rules. Prints on one or two A4 pages.
 */

const CELL = "border-b border-line px-4 py-3 align-top";
const HEAD = "border-b border-line bg-paper-2 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.12em] text-ink-2";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 break-inside-avoid">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-line">{children}</div>
    </section>
  );
}

function Header({ ticket }: { ticket: FlightTicket }) {
  return (
    <header className="grid gap-6 border-b border-line pb-6 sm:grid-cols-[1fr_auto_1fr] sm:items-start">
      <div>
        <p className="font-display text-2xl leading-none text-ink">Travel Magazine</p>
        <p className="mt-1 text-[0.625rem] font-semibold uppercase tracking-[0.28em] text-brass-deep">
          Tours &amp; Travels
        </p>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-ink">Ticket confirmation</p>
        <div className="mt-4 flex flex-wrap justify-center gap-6">
          {ticket.legs.map((leg, index) => (
            <div key={`${leg.flightNumber}-${index}`}>
              <p className="text-xs text-ink-2">
                {leg.airlineName}
                {ticket.legs.length > 1 ? ` · ${legLabel(index, ticket.legs.length)}` : ""}
              </p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-wider text-ink">{leg.pnr || "—"}</p>
              <p className="text-xs text-ink-3">Airline PNR</p>
            </div>
          ))}
        </div>
      </div>
      <dl className="text-sm sm:text-right">
        <div>
          <dt className="inline text-ink-3">Booking reference </dt>
          <dd className="inline font-mono font-semibold text-ink">{ticket.reference}</dd>
        </div>
        {ticket.paidAt ? (
          <div className="mt-1">
            <dt className="inline text-ink-3">Issued on </dt>
            <dd className="inline font-medium text-ink">{formatIssued(ticket.paidAt)}</dd>
          </div>
        ) : null}
      </dl>
    </header>
  );
}

function FlightRow({ leg, index, count }: { leg: TicketLeg; index: number; count: number }) {
  return (
    <tr>
      <td className={CELL}>
        {count > 1 ? <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-3">{legLabel(index, count)}</p> : null}
        <p className="font-semibold text-ink">{leg.flightNumber}</p>
        <p className="text-sm text-ink-2">{leg.airlineName}</p>
        <p className="text-sm text-ink-2">
          {leg.cabin} · {leg.refundable ? "Refundable" : "Non-refundable"}
        </p>
      </td>
      <td className={CELL}>
        <p className="font-semibold text-ink">
          {leg.originCity} ({leg.originCode})
        </p>
        <p className="text-sm text-ink">
          <span className="font-semibold">{leg.departTime}</span> {formatLongDate(leg.departDate)}
        </p>
      </td>
      <td className={CELL}>
        <p className="font-semibold text-ink">
          {leg.destinationCity} ({leg.destinationCode})
        </p>
        <p className="text-sm text-ink">
          <span className="font-semibold">{leg.arriveTime}</span> {formatLongDate(arrivalDate(leg))}
        </p>
      </td>
      <td className={CELL}>
        <p className="font-semibold text-ink">{formatDuration(leg.durationMinutes)}</p>
        <p className="text-sm text-ink-2">{formatStops(leg.stops, leg.via)}</p>
      </td>
      <td className={`${CELL} font-medium text-success`}>Confirmed</td>
    </tr>
  );
}

function Flights({ ticket }: { ticket: FlightTicket }) {
  return (
    <Section title="Flight details">
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <thead>
          <tr>
            {["Flight", "Depart", "Arrive", "Duration / stops", "Status"].map((label) => (
              <th key={label} scope="col" className={HEAD}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ticket.legs.map((leg, index) => (
            <FlightRow key={`${leg.flightNumber}-${index}`} leg={leg} index={index} count={ticket.legs.length} />
          ))}
        </tbody>
      </table>
      <p className="bg-paper-2 px-4 py-2 text-xs text-ink-2">
        All times are local to the departure or arrival airport, in 24-hour format.
      </p>
    </Section>
  );
}

function Passengers({ ticket }: { ticket: FlightTicket }) {
  const many = ticket.legs.length > 1;
  return (
    <Section title="Passenger details">
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <thead>
          <tr>
            {["Ticket no.", "Passenger", "Baggage", "Gender", "Status"].map((label) => (
              <th key={label} scope="col" className={HEAD}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ticket.passengers.map((passenger, index) => (
            <tr key={index}>
              <td className={`${CELL} font-mono text-sm`}>
                {ticket.legs.map((leg, legIndex) => (
                  <p key={legIndex} className={passenger.ticketNumbers[legIndex] ? "text-ink" : "text-ink-3"}>
                    {many ? `${legLabel(legIndex, ticket.legs.length).slice(0, 3).toUpperCase()} ` : ""}
                    {passenger.ticketNumbers[legIndex] || "Being issued"}
                  </p>
                ))}
              </td>
              <td className={CELL}>
                <p className="font-semibold text-ink">
                  {passenger.title} {passenger.firstName} {passenger.lastName}
                  <span className="ml-2 text-xs font-normal text-ink-3">{paxTypeLabel(passenger.paxType)}</span>
                </p>
              </td>
              <td className={`${CELL} text-sm text-ink-2`}>
                {ticket.legs.map((leg, legIndex) => (
                  <p key={legIndex}>
                    {many ? `${legLabel(legIndex, ticket.legs.length)}: ` : ""}
                    {leg.baggage || "As per airline rules"}
                  </p>
                ))}
              </td>
              <td className={`${CELL} text-sm text-ink`}>{genderOfTitle(passenger.title)}</td>
              <td className={`${CELL} text-sm font-medium text-success`}>Confirmed</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

function Payment({ ticket }: { ticket: FlightTicket }) {
  const seats = ticket.adults + ticket.children;
  const fares = [ticket.outboundFareInr, ticket.returnFareInr].filter((fare): fare is number => fare !== null);
  const rows = [
    ...fares.map((fare, index) => ({
      label: `${legLabel(index, fares.length)} fare: ${formatInr(fare)} × ${seats} traveller${seats === 1 ? "" : "s"}`,
      value: formatInr(fare * seats),
    })),
    { label: "Gross fare", value: formatInr(ticket.totalInr), strong: true },
    ...(ticket.amountPaidInr !== null ? [{ label: "Amount paid", value: formatInr(ticket.amountPaidInr), strong: true }] : []),
  ];

  return (
    <Section title="Payment details">
      <table className="w-full border-collapse">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className={"strong" in row ? "bg-paper-2" : undefined}>
              <td className={`${CELL} ${"strong" in row ? "font-semibold text-ink" : "text-ink-2"}`}>{row.label}</td>
              <td className={`${CELL} text-right tabular-nums ${"strong" in row ? "font-semibold text-ink" : "text-ink"}`}>
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

function Information({ ticket, contact }: { ticket: FlightTicket; contact: TicketContact }) {
  const refundable = ticket.legs.every((leg) => leg.refundable);
  const notes = [
    `Use the airline PNR above when you contact the airline, and booking reference ${ticket.reference} when you contact us.`,
    "Carry this ticket (printed or on your phone), a valid passport, and any visas needed for your destination and transit airports.",
    "Check in online on the airline's website when it opens, and reach the airport at least 3 hours before an international departure.",
    "Flight times can change. Check your flight status with the airline 24 hours before departure.",
    refundable
      ? "This fare is refundable under the airline's rules. For changes or cancellations, contact us; airline charges apply."
      : "This fare is non-refundable. For any change, contact us; airline rules and charges apply.",
    "Power banks and spare batteries go in hand baggage only, never in checked baggage.",
  ];

  return (
    <section className="mt-8 break-inside-avoid">
      <h2 className="text-base font-semibold text-ink">Important information</h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-2">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <p className="mt-6 border-t border-line pt-4 text-sm text-ink-2">
        Travel Magazine Tours &amp; Travels · {contact.phone} · {contact.email}
        {contact.address ? <span className="block text-xs text-ink-3">{contact.address}</span> : null}
      </p>
    </section>
  );
}

export function TicketDocument({ ticket, contact }: { ticket: FlightTicket; contact: TicketContact }) {
  return (
    <article className="mx-auto max-w-[60rem] rounded-2xl border border-line bg-paper p-6 shadow-sm [print-color-adjust:exact] sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
      <Header ticket={ticket} />
      <Flights ticket={ticket} />
      <Passengers ticket={ticket} />
      <Payment ticket={ticket} />
      <Information ticket={ticket} contact={contact} />
    </article>
  );
}

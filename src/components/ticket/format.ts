import { addDaysISO, formatLongDate } from "@/lib/flights/dates";
import type { FlightTicket, TicketLeg } from "@/lib/flights/booking/ticket";

/** Shared wording for the ticket page, the admin preview and emails. */

export function arrivalDate(leg: TicketLeg): string {
  return addDaysISO(leg.departDate, leg.arriveDayOffset);
}

export function legLabel(index: number, legs: number): string {
  if (legs === 1) return "Flight";
  return index === 0 ? "Departure" : "Return";
}

/** e.g. "15 Dec 2026, 13:22" in India time. */
export function formatIssued(isoTimestamp: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(isoTimestamp));
}

export function travellersText(ticket: Pick<FlightTicket, "adults" | "children">): string {
  const adults = `${ticket.adults} adult${ticket.adults === 1 ? "" : "s"}`;
  if (ticket.children === 0) return adults;
  return `${adults}, ${ticket.children} child${ticket.children === 1 ? "" : "ren"}`;
}

export { formatLongDate };

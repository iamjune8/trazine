import { emailConfig, escapeHtml } from "@/lib/email";
import { formatLongDate } from "../dates";
import { formatInr } from "../format";
import { paxTypeLabel } from "./rules";
import type { FlightTicket, TicketLeg } from "./ticket";

/**
 * Booking emails. Like the lead emails, these never throw: the booking is
 * already saved when they run, and a failed email mustn't undo that.
 *
 * Passport details are never put in an email. The team gets a link to the
 * admin; the traveller gets a link to their private ticket page.
 */

export type EmailOutcome = "traveller" | "team" | "failed";

/**
 * Resend's test sender (onboarding@resend.dev) can only reach the account's
 * own inbox, so until a domain is verified, traveller emails go to the team
 * to forward.
 */
function canEmailTravellers(): boolean {
  return !emailConfig.from.includes("resend.dev");
}

const MUTED = "#6b6152";
const INK = "#17140f";

function row(label: string, value: string): string {
  return value
    ? `<tr><td style="padding:5px 16px 5px 0;color:${MUTED};font-size:13px;white-space:nowrap;vertical-align:top;">${label}</td><td style="padding:5px 0;color:${INK};font-size:14px;">${escapeHtml(value)}</td></tr>`
    : "";
}

function legLine(leg: TicketLeg): string {
  return `${leg.airlineName} ${leg.flightNumber} · ${leg.originCity} (${leg.originCode}) → ${leg.destinationCity} (${leg.destinationCode}) · ${formatLongDate(leg.departDate)}, ${leg.departTime}`;
}

function travellerCount(ticket: FlightTicket): string {
  const parts = [
    `${ticket.adults} adult${ticket.adults === 1 ? "" : "s"}`,
    ticket.children > 0 ? `${ticket.children} child${ticket.children === 1 ? "" : "ren"}` : "",
  ].filter(Boolean);
  return parts.join(", ");
}

function button(href: string, label: string): string {
  return `<p style="margin:24px 0 0;"><a href="${escapeHtml(href)}" style="display:inline-block;background:#f5c518;color:${INK};padding:12px 22px;border-radius:999px;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;text-decoration:none;">${label}</a></p>`;
}

function frame(heading: string, body: string): string {
  return `
    <div style="font-family:Georgia,'Times New Roman',serif;max-width:520px;margin:0 auto;padding:24px;">
      <p style="font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#8a6400;margin:0 0 8px;">Travel Magazine Tours &amp; Travels</p>
      <h1 style="font-size:22px;color:${INK};margin:0 0 20px;">${heading}</h1>
      ${body}
    </div>`;
}

async function send(message: { to: string; subject: string; html: string; replyTo?: string }): Promise<boolean> {
  if (!emailConfig.resend) return false;
  try {
    const { error } = await emailConfig.resend.emails.send({ from: emailConfig.from, ...message });
    if (error) {
      console.error("[booking-email] Resend rejected the email", error);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[booking-email] failed to send", error);
    return false;
  }
}

export type BookingRequestNotice = {
  readonly ticket: FlightTicket;
  readonly leadPassenger: string;
  readonly contactEmail: string;
  readonly contactPhone: string;
  readonly adminUrl: string;
};

/** To the team: a new booking request to call back about. */
export async function sendBookingRequestToTeam(notice: BookingRequestNotice): Promise<void> {
  const { ticket } = notice;
  const html = frame(
    `New flight booking request · ${escapeHtml(ticket.reference)}`,
    `<table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
      ${ticket.legs.map((leg, index) => row(index === 0 ? "Flight" : "Return", legLine(leg))).join("")}
      ${row("Travellers", travellerCount(ticket))}
      ${row("Lead passenger", notice.leadPassenger)}
      ${row("Phone", notice.contactPhone)}
      ${row("Email", notice.contactEmail)}
      ${row("Total quoted", formatInr(ticket.totalInr))}
    </table>
    <p style="margin:20px 0 0;color:${MUTED};font-size:13px;">Call to confirm the seats and take payment, then mark it paid in admin to issue the ticket. Passport details are in the admin, not in this email.</p>
    ${button(notice.adminUrl, "Open the booking")}`,
  );

  await send({
    to: emailConfig.teamEmail,
    replyTo: notice.contactEmail,
    subject: `Flight booking request ${ticket.reference} · ${ticket.legs[0]?.originCode ?? ""}→${ticket.legs[0]?.destinationCode ?? ""}`,
    html,
  });
}

export type TicketNotice = {
  readonly ticket: FlightTicket;
  readonly contactEmail: string;
  readonly ticketUrl: string;
  /** "issued" when payment is confirmed; "updated" when ticket numbers are added. */
  readonly reason: "issued" | "updated";
};

/** To the traveller (or, until the domain is verified, to the team to forward). */
export async function sendTicketEmail(notice: TicketNotice): Promise<EmailOutcome> {
  const { ticket } = notice;
  const direct = canEmailTravellers();
  const heading = notice.reason === "issued" ? "Your flight ticket" : "Your updated flight ticket";

  const forwardNote = direct
    ? ""
    : `<p style="margin:0 0 20px;padding:12px 14px;background:#fff7d6;color:${INK};font-family:Arial,sans-serif;font-size:13px;">Forward this email to <strong>${escapeHtml(notice.contactEmail)}</strong>. Emails can't go to travellers directly until travzine.in is verified in Resend.</p>`;

  const legs = ticket.legs
    .map((leg, index) => row(index === 0 ? "Flight" : "Return", `${legLine(leg)} · Airline PNR ${leg.pnr}`))
    .join("");
  const passengers = ticket.passengers
    .map((p, index) =>
      row(
        index === 0 ? "Passengers" : "",
        `${p.title} ${p.firstName} ${p.lastName} (${paxTypeLabel(p.paxType)})${
          p.ticketNumbers.some(Boolean) ? ` · Ticket ${p.ticketNumbers.filter(Boolean).join(" / ")}` : ""
        }`,
      ),
    )
    .join("");

  const html = frame(
    `${heading} · ${escapeHtml(ticket.reference)}`,
    `${forwardNote}
    <table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
      ${legs}
      ${passengers}
      ${row("Amount paid", ticket.amountPaidInr ? formatInr(ticket.amountPaidInr) : "")}
    </table>
    <p style="margin:20px 0 0;color:${MUTED};font-size:13px;">Open your ticket to download or print it. Keep the link private: anyone with it can see your booking.</p>
    ${button(notice.ticketUrl, "View and download your ticket")}`,
  );

  const sent = await send({
    to: direct ? notice.contactEmail : emailConfig.teamEmail,
    replyTo: direct ? emailConfig.teamEmail : notice.contactEmail,
    subject: direct
      ? `${heading} ${ticket.reference}`
      : `Forward to ${notice.contactEmail}: ${heading.toLowerCase()} ${ticket.reference}`,
    html,
  });

  if (!sent) return "failed";
  return direct ? "traveller" : "team";
}

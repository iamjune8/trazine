import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/admin/ui/Card";
import { Badge } from "@/components/admin/ui/Badge";
import { AdminButton } from "@/components/admin/ui/AdminButton";
import { AdminCheckboxField, AdminSelectField, AdminTextAreaField, AdminTextField } from "@/components/admin/ui/AdminField";
import { AdminDeleteButton } from "@/components/admin/ui/AdminDeleteButton";
import { Icon } from "@/components/ui/Icon";
import { formatInr } from "@/lib/flights/format";
import { formatLongDate } from "@/lib/flights/dates";
import { formatIssued, legLabel } from "@/components/ticket/format";
import { whatsappLink } from "@/data/site";
import { BookingPassengers } from "../BookingPassengers";
import { cancelFlightBooking, confirmFlightBooking, deleteFlightBooking, resendFlightTicket, saveBookingNotes } from "../actions";
import { EMAIL_TEXT, ERROR_TEXT, PAYMENT_METHODS, SAVED_TEXT, STATUS_LABEL } from "../messages";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string; email?: string }>;
};

function Notice({ tone, children }: { tone: "success" | "danger" | "warning"; children: React.ReactNode }) {
  const styles = {
    success: "border-admin-success/30 bg-admin-success/10 text-admin-success",
    danger: "border-admin-danger/30 bg-admin-danger/10 text-admin-danger",
    warning: "border-admin-warning/30 bg-admin-warning/10 text-admin-warning",
  }[tone];
  return <p className={`mt-4 rounded-xl border px-4 py-3 text-sm ${styles}`}>{children}</p>;
}

export default async function FlightBookingPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { saved, error, email } = await searchParams;
  const supabase = await createClient();

  const { data: booking } = await supabase.from("flight_bookings").select("*").eq("id", id).maybeSingle();
  if (!booking) notFound();

  const fareIds = [booking.outbound_fare_id, booking.return_fare_id].filter((v): v is string => v !== null);
  const [{ data: passengers }, { data: fares }] = await Promise.all([
    supabase.from("flight_booking_passengers").select("*").eq("booking_id", id),
    supabase.from("flight_fares").select("*").in("id", fareIds),
  ]);

  const legFares = fareIds
    .map((fareId) => fares?.find((fare) => fare.id === fareId))
    .filter((fare) => fare !== undefined);
  const seats = booking.adults + booking.children;
  const status = STATUS_LABEL[booking.status] ?? STATUS_LABEL.requested;
  const requested = booking.status === "requested";
  const confirmed = booking.status === "confirmed";
  const ticketPath = `/ticket/${booking.ticket_token}`;
  const phoneDigits = booking.contact_phone.replace(/\D/g, "");
  const legs = legFares.map((fare, index) => ({
    label: legLabel(index, legFares.length),
    flightNumber: fare.flight_number,
    departDate: fare.depart_date,
  }));

  const emailNote = email ? EMAIL_TEXT[email] : "";

  return (
    <div>
      <Link
        href="/admin/flights/bookings"
        className="inline-flex items-center gap-1.5 text-sm text-admin-text-3 transition-colors duration-200 hover:text-admin-text"
      >
        <Icon name="chevron-left" size={15} />
        All bookings
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-2xl font-semibold tracking-wider text-admin-text">{booking.reference}</h1>
        <Badge tone={status.tone}>{status.label}</Badge>
        <span className="text-sm text-admin-text-3">Requested {formatIssued(booking.created_at)}</span>
        <Link
          href={ticketPath}
          target="_blank"
          rel="noreferrer"
          className="ml-auto inline-flex items-center gap-1.5 text-sm text-admin-violet hover:underline"
        >
          {confirmed ? "Open the ticket" : "Open the traveller's page"}
          <Icon name="arrow-up-right" size={14} />
        </Link>
      </div>

      {saved && SAVED_TEXT[saved] ? <Notice tone="success">{SAVED_TEXT[saved]}</Notice> : null}
      {error ? <Notice tone="danger">{ERROR_TEXT[error] ?? ERROR_TEXT.save}</Notice> : null}
      {emailNote ? <Notice tone={email === "failed" ? "warning" : "success"}>{emailNote}</Notice> : null}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-sm font-semibold text-admin-text">Flights</h2>
            <ul className="mt-4 space-y-4">
              {legFares.map((fare, index) => (
                <li key={fare.id} className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.12em] text-admin-text-3">
                      {legLabel(index, legFares.length)} · {formatLongDate(fare.depart_date)}
                    </p>
                    <p className="mt-1 font-medium text-admin-text">
                      {fare.origin_code} → {fare.destination_code} · {fare.airline_name} {fare.flight_number} ·{" "}
                      {fare.depart_time.slice(0, 5)}
                    </p>
                    <p className="text-sm text-admin-text-2">
                      PNR <span className="font-mono tracking-wider">{fare.pnr || "not set"}</span> · {fare.seats_available}{" "}
                      seats left now ·{" "}
                      {formatInr(index === 0 ? booking.outbound_fare_inr : (booking.return_fare_inr ?? 0))} per person
                      when booked
                    </p>
                  </div>
                  <Link href={`/admin/flights/${fare.id}`} className="text-sm text-admin-violet hover:underline">
                    Edit fare
                  </Link>
                </li>
              ))}
            </ul>
            {requested && legFares.some((fare) => fare.seats_available < seats) ? (
              <Notice tone="warning">
                A flight has fewer than {seats} seats left. Add seats to the fare before marking this paid.
              </Notice>
            ) : null}
            {requested && legFares.some((fare) => !fare.pnr) ? (
              <Notice tone="warning">Add the PNR to the fare before marking this paid: the ticket shows it.</Notice>
            ) : null}
          </Card>

          <Card className="p-6">
            <h2 className="text-sm font-semibold text-admin-text">
              Passengers · {booking.adults} adult{booking.adults === 1 ? "" : "s"}
              {booking.children > 0 ? `, ${booking.children} child${booking.children === 1 ? "" : "ren"}` : ""}
            </h2>
            <div className="mt-4">
              <BookingPassengers bookingId={booking.id} passengers={passengers ?? []} legs={legs} confirmed={confirmed} />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-sm font-semibold text-admin-text">Contact</h2>
            <p className="mt-3 text-sm">
              <a href={`tel:${booking.contact_phone}`} className="text-admin-text hover:underline">
                {booking.contact_phone}
              </a>
              {phoneDigits.length >= 10 ? (
                <a
                  href={whatsappLink(phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits, `Hello, about your flight booking ${booking.reference}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="ml-3 text-admin-violet hover:underline"
                >
                  WhatsApp
                </a>
              ) : null}
            </p>
            <p className="mt-1 text-sm">
              <a href={`mailto:${booking.contact_email}`} className="break-all text-admin-text hover:underline">
                {booking.contact_email}
              </a>
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-sm font-semibold text-admin-text">Payment</h2>
            <p className="mt-3 text-2xl font-semibold text-admin-text">{formatInr(booking.total_inr)}</p>
            <p className="text-xs text-admin-text-3">Quoted for {seats} traveller{seats === 1 ? "" : "s"}</p>

            {requested ? (
              <form action={confirmFlightBooking.bind(null, booking.id)} className="mt-5 space-y-4">
                <AdminTextField
                  label="Amount received (₹)"
                  name="amount"
                  type="number"
                  min={1}
                  required
                  defaultValue={booking.total_inr}
                />
                <AdminSelectField label="Paid by" name="method" options={PAYMENT_METHODS} required defaultValue="" />
                <AdminTextField label="Payment reference" name="reference" maxLength={80} hint="UTR or transaction ID, optional." />
                <AdminButton type="submit" icon="check" className="w-full">
                  Mark paid and issue ticket
                </AdminButton>
                <p className="text-xs text-admin-text-3">
                  Takes {seats} seat{seats === 1 ? "" : "s"} off each flight and emails the ticket with the PNR.
                </p>
              </form>
            ) : null}

            {confirmed ? (
              <div className="mt-5 space-y-2 text-sm text-admin-text-2">
                <p>
                  Received <span className="font-medium text-admin-text">{formatInr(booking.amount_paid_inr ?? 0)}</span>{" "}
                  by {booking.payment_method || "—"}
                  {booking.payment_reference ? ` · ${booking.payment_reference}` : ""}
                </p>
                {booking.paid_at ? <p className="text-xs text-admin-text-3">Marked paid {formatIssued(booking.paid_at)}</p> : null}
                <form action={resendFlightTicket.bind(null, booking.id)} className="pt-3">
                  <AdminButton type="submit" variant="outline" size="sm" icon="mail">
                    Email the ticket again
                  </AdminButton>
                </form>
              </div>
            ) : null}

            {booking.status === "cancelled" && booking.cancelled_at ? (
              <p className="mt-5 text-sm text-admin-text-2">Cancelled {formatIssued(booking.cancelled_at)}</p>
            ) : null}
          </Card>

          {booking.status !== "cancelled" ? (
            <Card className="p-6">
              <h2 className="text-sm font-semibold text-admin-text">Cancel booking</h2>
              <form action={cancelFlightBooking.bind(null, booking.id)} className="mt-4 space-y-4">
                {confirmed ? (
                  <AdminCheckboxField
                    name="return_seats"
                    label={`Put the ${seats} seat${seats === 1 ? "" : "s"} back on sale`}
                    defaultChecked
                    hint="Untick if the seats can't be resold (e.g. the ticket was already issued)."
                  />
                ) : (
                  <p className="text-xs text-admin-text-3">No seats were taken yet, so nothing changes on the flight.</p>
                )}
                <AdminDeleteButton confirmText={`Cancel booking ${booking.reference}?`}>Cancel booking</AdminDeleteButton>
              </form>
            </Card>
          ) : (
            <Card className="p-6">
              <h2 className="text-sm font-semibold text-admin-text">Delete booking</h2>
              <p className="mt-2 text-xs text-admin-text-3">
                Removes this booking and the passengers&rsquo; passport details for good. The traveller&rsquo;s link
                stops working.
              </p>
              <form action={deleteFlightBooking.bind(null, booking.id)} className="mt-4">
                <AdminDeleteButton
                  confirmText={`Delete booking ${booking.reference} and its passport details? This can't be undone.`}
                >
                  Delete booking
                </AdminDeleteButton>
              </form>
            </Card>
          )}

          <Card className="p-6">
            <form action={saveBookingNotes.bind(null, booking.id)} className="space-y-3">
              <AdminTextAreaField
                label="Team notes"
                name="team_notes"
                rows={4}
                maxLength={2000}
                defaultValue={booking.team_notes}
                hint="Only the team sees these."
              />
              <AdminButton type="submit" variant="outline" size="sm">
                Save notes
              </AdminButton>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

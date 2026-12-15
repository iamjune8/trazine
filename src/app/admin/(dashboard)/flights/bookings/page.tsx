import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Card } from "@/components/admin/ui/Card";
import { Badge } from "@/components/admin/ui/Badge";
import { formatInr } from "@/lib/flights/format";
import { formatLongDate } from "@/lib/flights/dates";
import { formatIssued } from "@/components/ticket/format";
import { STATUS_LABEL } from "./messages";

export const dynamic = "force-dynamic";

const TABS = [
  { id: "requested", label: "Awaiting payment" },
  { id: "confirmed", label: "Paid" },
  { id: "cancelled", label: "Cancelled" },
  { id: "all", label: "All" },
] as const;
type TabId = (typeof TABS)[number]["id"];

type Props = { searchParams: Promise<{ status?: string; ref?: string }> };

export default async function FlightBookingsPage({ searchParams }: Props) {
  const { status, ref } = await searchParams;
  const tab: TabId = TABS.some((t) => t.id === status) ? (status as TabId) : "requested";
  const supabase = await createClient();

  // From the team email: ?ref=TM7K3QX9 jumps straight to that booking.
  if (ref && /^TM[A-Z0-9]{6}$/.test(ref)) {
    const { data: match } = await supabase.from("flight_bookings").select("id").eq("reference", ref).maybeSingle();
    if (match) redirect(`/admin/flights/bookings/${match.id}`);
  }

  const base = supabase
    .from("flight_bookings")
    .select("id, reference, status, created_at, adults, children, total_inr, outbound_fare_id, return_fare_id")
    .order("created_at", { ascending: false })
    .limit(200);
  const { data: bookings, error } = tab === "all" ? await base : await base.eq("status", tab);

  const ids = (bookings ?? []).map((b) => b.id);
  const fareIds = [...new Set((bookings ?? []).map((b) => b.outbound_fare_id))];
  const [{ data: leads }, { data: fares }] = await Promise.all([
    ids.length
      ? supabase
          .from("flight_booking_passengers")
          .select("booking_id, title, first_name, last_name")
          .in("booking_id", ids)
          .eq("position", 1)
      : Promise.resolve({ data: [] }),
    fareIds.length
      ? supabase
          .from("flight_fares")
          .select("id, origin_code, destination_code, airline_name, flight_number, depart_date")
          .in("id", fareIds)
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Sales"
        title="Flight bookings"
        description="Booking requests from the website. Call the traveller, take payment, then mark it paid to take the seats off and issue the ticket."
      />

      <nav aria-label="Booking status" className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        {TABS.map((t, index) => (
          <span key={t.id} className="flex items-center gap-3">
            {index > 0 ? <span className="text-admin-text-3">·</span> : null}
            <Link
              href={`/admin/flights/bookings?status=${t.id}`}
              aria-current={tab === t.id ? "page" : undefined}
              className={tab === t.id ? "font-medium text-admin-text" : "text-admin-text-3 hover:text-admin-text"}
            >
              {t.label}
            </Link>
          </span>
        ))}
      </nav>

      {error ? (
        <p className="mt-6 rounded-xl border border-admin-danger/30 bg-admin-danger/10 px-4 py-3 text-sm text-admin-danger">
          Couldn&rsquo;t load bookings: {error.message}. If the table doesn&rsquo;t exist yet, run
          supabase/migrations/20261216_flight_bookings.sql in the Supabase SQL editor.
        </p>
      ) : null}

      <Card className="mt-6 overflow-hidden">
        {!bookings || bookings.length === 0 ? (
          <p className="p-8 text-admin-text-3">
            {tab === "requested" ? "No bookings waiting for payment." : "No bookings here yet."}
          </p>
        ) : (
          <ul>
            {bookings.map((booking, i) => {
              const fare = fares?.find((f) => f.id === booking.outbound_fare_id);
              const lead = leads?.find((p) => p.booking_id === booking.id);
              const label = STATUS_LABEL[booking.status] ?? STATUS_LABEL.requested;
              const travellers = booking.adults + booking.children;
              return (
                <li key={booking.id} className={i !== bookings.length - 1 ? "border-b border-admin-border-soft" : ""}>
                  <Link
                    href={`/admin/flights/bookings/${booking.id}`}
                    className="group flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 transition-colors hover:bg-white/[0.02]"
                  >
                    <span className="w-28 shrink-0 font-mono text-sm tracking-wider text-admin-text">
                      {booking.reference}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-admin-text group-hover:underline">
                        {lead ? `${lead.title} ${lead.first_name} ${lead.last_name}` : "—"}
                        <span className="font-normal text-admin-text-3">
                          {" "}
                          · {travellers} traveller{travellers === 1 ? "" : "s"}
                        </span>
                      </span>
                      <span className="block text-xs text-admin-text-3">
                        {fare
                          ? `${fare.origin_code} → ${fare.destination_code} · ${fare.airline_name} ${fare.flight_number} · ${formatLongDate(fare.depart_date)}`
                          : "Flight removed"}
                        {booking.return_fare_id ? " · with return" : ""}
                      </span>
                    </span>
                    <span className="text-xs text-admin-text-3">{formatIssued(booking.created_at)}</span>
                    <span className="text-sm font-medium text-admin-text">{formatInr(booking.total_inr)}</span>
                    <Badge tone={label.tone}>{label.label}</Badge>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

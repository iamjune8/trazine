import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Card } from "@/components/admin/ui/Card";
import { Badge } from "@/components/admin/ui/Badge";
import { AdminButton, AdminButtonLink } from "@/components/admin/ui/AdminButton";
import { Icon } from "@/components/ui/Icon";
import { formatInr } from "@/lib/flights/format";
import { formatLongDate, todayIndiaISO } from "@/lib/flights/dates";
import { updateFlightSeats } from "./actions";
import { AdminActionForm } from "@/components/admin/ui/AdminActionForm";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ saved?: string; past?: string }> };

export default async function FlightFaresAdminPage({ searchParams }: Props) {
  const { saved, past } = await searchParams;
  const showPast = past === "1";
  const today = todayIndiaISO();

  const supabase = await createClient();
  const query = supabase
    .from("flight_fares")
    .select(
      "id, airline_name, flight_number, origin_code, destination_code, depart_date, depart_time, fare_inr, seats_available, active, pnr",
    )
    .order("depart_date", { ascending: !showPast })
    .order("depart_time", { ascending: true })
    .limit(300);
  const { data: fares, error } = showPast
    ? await query.lt("depart_date", today)
    : await query.gte("depart_date", today);

  return (
    <div>
      <PageHeader
        eyebrow="Sales"
        title="Flight fares"
        description="Your discounted seats. Each row is one flight on one date; the website shows it only while it is switched on and has seats left."
        actions={
          <div className="flex flex-wrap gap-3">
            <AdminButtonLink href="/admin/flights/upload" icon="upload" variant="outline">
              Upload Excel
            </AdminButtonLink>
            <AdminButtonLink href="/admin/flights/new" icon="plus" withArrow>
              Add flight
            </AdminButtonLink>
          </div>
        }
      />

      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        <Link
          href="/admin/flights"
          className={!showPast ? "font-medium text-admin-text" : "text-admin-text-3 hover:text-admin-text"}
        >
          Upcoming
        </Link>
        <span className="text-admin-text-3">·</span>
        <Link
          href="/admin/flights?past=1"
          className={showPast ? "font-medium text-admin-text" : "text-admin-text-3 hover:text-admin-text"}
        >
          Departed
        </Link>
        {saved ? (
          <span className="ml-auto inline-flex items-center gap-2 text-admin-success">
            <Icon name="check" size={15} />
            Saved.
          </span>
        ) : null}
      </div>

      {error ? (
        <p className="mt-6 rounded-xl border border-admin-danger/30 bg-admin-danger/10 px-4 py-3 text-sm text-admin-danger">
          Couldn&rsquo;t load flight fares: {error.message}. If the table doesn&rsquo;t exist yet,
          run supabase/migrations/20261215_flight_fares.sql in the Supabase SQL editor.
        </p>
      ) : null}

      <Card className="mt-6 overflow-hidden">
        {!fares || fares.length === 0 ? (
          <p className="p-8 text-admin-text-3">
            {showPast
              ? "No departed flights."
              : "No upcoming flights yet. Add one, or upload an Excel sheet of seats."}
          </p>
        ) : (
          <ul>
            {fares.map((fare, i) => {
              const boundSeats = updateFlightSeats.bind(null, fare.id);
              const status = !fare.active
                ? { tone: "neutral" as const, label: "Hidden" }
                : fare.seats_available === 0
                  ? { tone: "danger" as const, label: "Sold out" }
                  : { tone: "success" as const, label: "On sale" };
              return (
                <li
                  key={fare.id}
                  className={`flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4 ${i !== fares.length - 1 ? "border-b border-admin-border-soft" : ""}`}
                >
                  <Link href={`/admin/flights/${fare.id}`} className="group flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="w-36 shrink-0 text-sm text-admin-text-2">
                      {formatLongDate(fare.depart_date)}
                    </span>
                    <span className="text-sm font-medium text-admin-text group-hover:underline">
                      {fare.origin_code} → {fare.destination_code}
                    </span>
                    <span className="text-xs text-admin-text-3">
                      {fare.airline_name} {fare.flight_number} · {fare.depart_time.slice(0, 5)}
                    </span>
                    {fare.pnr ? (
                      <span className="font-mono text-xs tracking-wider text-admin-text-2">PNR {fare.pnr}</span>
                    ) : null}
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </Link>
                  <span className="text-sm font-medium text-admin-text">{formatInr(fare.fare_inr)}</span>
                  <AdminActionForm action={boundSeats} className="flex flex-wrap items-center gap-2">
                    <label className="text-xs text-admin-text-3" htmlFor={`seats-${fare.id}`}>
                      Seats
                    </label>
                    <input
                      id={`seats-${fare.id}`}
                      name="seats_available"
                      type="number"
                      min={0}
                      max={500}
                      defaultValue={fare.seats_available}
                      className="h-9 w-20 rounded-lg border border-admin-border bg-white/[0.03] px-2.5 text-sm text-admin-text"
                    />
                    <AdminButton type="submit" size="sm" variant="outline">
                      Update
                    </AdminButton>
                  </AdminActionForm>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

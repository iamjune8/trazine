import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminDeleteButton } from "@/components/admin/ui/AdminDeleteButton";
import { AdminTextField } from "@/components/admin/ui/AdminField";
import { AdminButton } from "@/components/admin/ui/AdminButton";
import { Card } from "@/components/admin/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { FlightFareForm } from "../FlightFareForm";
import { updateFlightFare, deleteFlightFare, copyFlightFareToDate } from "../actions";
import { flightSearchHref } from "@/lib/flights/params";
import { AdminActionForm } from "@/components/admin/ui/AdminActionForm";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditFlightFarePage({ params, searchParams }: Props) {
  const { id } = await params;
  const { saved } = await searchParams;
  const supabase = await createClient();
  const { data: fare } = await supabase.from("flight_fares").select("*").eq("id", id).maybeSingle();

  if (!fare) notFound();

  const title = `${fare.origin_code} → ${fare.destination_code} · ${fare.airline_name} ${fare.flight_number}`;
  const liveHref = flightSearchHref({
    from: fare.origin_code,
    to: fare.destination_code,
    date: fare.depart_date,
    cabin: fare.cabin,
  });

  return (
    <div>
      <Link
        href="/admin/flights"
        className="inline-flex items-center gap-1.5 text-sm text-admin-text-3 transition-colors duration-200 hover:text-admin-text"
      >
        <Icon name="chevron-left" size={15} />
        All flight fares
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold text-admin-text sm:text-3xl">{title}</h1>
        <div className="flex items-center gap-3">
          <a
            href={liveHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-admin-text-2 hover:text-admin-text"
          >
            View on website
            <Icon name="arrow-up-right" size={14} />
          </a>
          <AdminActionForm action={deleteFlightFare.bind(null, fare.id)}>
            <AdminDeleteButton confirmText={`Delete ${title}? This can't be undone.`} />
          </AdminActionForm>
        </div>
      </div>

      {saved ? (
        <p className="mt-6 inline-flex items-center gap-2 rounded-xl border border-admin-success/30 bg-admin-success/10 px-4 py-2 text-sm text-admin-success">
          <Icon name="check" size={15} />
          Saved.
        </p>
      ) : null}

      <Card className="mt-8 p-6">
        <AdminActionForm action={copyFlightFareToDate.bind(null, fare.id)} className="flex flex-wrap items-end gap-3">
          <AdminTextField
            label="Copy to another date"
            name="copy_date"
            type="date"
            required
            hint="Same flight, fare and seat count; you can edit the copy afterwards."
            className="w-64"
          />
          <AdminButton type="submit" variant="outline" icon="plus">
            Copy flight
          </AdminButton>
        </AdminActionForm>
      </Card>

      <FlightFareForm
        action={updateFlightFare.bind(null, fare.id)}
        submitLabel="Save changes"
        defaultValues={fare}
      />
    </div>
  );
}

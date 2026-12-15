import {
  AdminTextField,
  AdminTextAreaField,
  AdminCheckboxField,
  AdminSelectField,
} from "@/components/admin/ui/AdminField";
import { AdminButton } from "@/components/admin/ui/AdminButton";
import { SectionCard } from "@/components/admin/ui/Card";
import { CABINS } from "@/lib/flights/types";
import { allAirports } from "@/data/searchOptions";
import type { Database } from "@/lib/supabase/types";
import { ARRIVAL_DAYS, STOP_OPTIONS } from "./fareLabels";
import { AdminActionForm } from "@/components/admin/ui/AdminActionForm";
import type { AdminFormAction } from "@/lib/admin/formState";

type FareRow = Database["public"]["Tables"]["flight_fares"]["Row"];

const AIRPORT_LIST_ID = "admin-airport-codes";

/**
 * One flight on one date at one fare. Times are the local airport times
 * printed on the ticket; duration is entered rather than worked out, since
 * the two ends are usually in different time zones.
 */
export function FlightFareForm({
  action,
  submitLabel,
  defaultValues,
}: {
  action: AdminFormAction;
  submitLabel: string;
  defaultValues?: FareRow;
}) {
  const d = defaultValues;
  const durationHours = d ? Math.floor(d.duration_minutes / 60) : undefined;
  const durationMins = d ? d.duration_minutes % 60 : undefined;

  return (
    <AdminActionForm action={action} className="mt-8 space-y-6">
      <datalist id={AIRPORT_LIST_ID}>
        {allAirports.map((airport) => (
          <option key={airport.code} value={airport.code}>
            {airport.city}
          </option>
        ))}
      </datalist>

      <SectionCard icon="plane" title="Flight" description="Airline, flight number and route.">
        <div className="grid gap-5 sm:grid-cols-3">
          <AdminTextField label="Airline" name="airline_name" required placeholder="IndiGo" defaultValue={d?.airline_name} />
          <AdminTextField label="Airline code" name="airline_code" placeholder="6E" maxLength={2} hint="2 characters, shown as the airline badge." defaultValue={d?.airline_code} />
          <AdminTextField label="Flight number(s)" name="flight_number" required placeholder="6E 1441" hint="Add both numbers for a connection: 6E 5198, 6E 1441" defaultValue={d?.flight_number} />
        </div>
        <div className="grid gap-5 sm:grid-cols-4">
          <AdminTextField label="From (code)" name="origin_code" required list={AIRPORT_LIST_ID} maxLength={3} placeholder="BOM" defaultValue={d?.origin_code ?? "BOM"} />
          <AdminTextField label="From (city)" name="origin_city" required placeholder="Mumbai" defaultValue={d?.origin_city ?? "Mumbai"} />
          <AdminTextField label="To (code)" name="destination_code" required list={AIRPORT_LIST_ID} maxLength={3} placeholder="DXB" defaultValue={d?.destination_code} />
          <AdminTextField label="To (city)" name="destination_city" required placeholder="Dubai" defaultValue={d?.destination_city} />
        </div>
      </SectionCard>

      <SectionCard icon="calendar" title="Schedule" accent="cyan" description="Local times at each airport, as printed on the ticket.">
        <div className="grid gap-5 sm:grid-cols-4">
          <AdminTextField label="Departure date" name="depart_date" type="date" required defaultValue={d?.depart_date} />
          <AdminTextField label="Departs at" name="depart_time" type="time" required defaultValue={d?.depart_time?.slice(0, 5)} />
          <AdminTextField label="Arrives at" name="arrive_time" type="time" required defaultValue={d?.arrive_time?.slice(0, 5)} />
          <AdminSelectField
            label="Arrives on"
            name="arrive_day_offset_label"
            options={ARRIVAL_DAYS}
            placeholder="Same day"
            defaultValue={d ? ARRIVAL_DAYS[d.arrive_day_offset] : ""}
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-4">
          <AdminTextField label="Duration (hours)" name="duration_hours" type="number" min={0} max={47} required defaultValue={durationHours} />
          <AdminTextField label="Duration (minutes)" name="duration_mins" type="number" min={0} max={59} required defaultValue={durationMins ?? 0} />
          <AdminSelectField
            label="Stops"
            name="stops_label"
            options={STOP_OPTIONS}
            placeholder="Non-stop"
            defaultValue={d ? STOP_OPTIONS[d.stops] : ""}
          />
          <AdminTextField label="Via (if a stop)" name="via" placeholder="Abu Dhabi (AUH)" defaultValue={d?.via} />
        </div>
      </SectionCard>

      <SectionCard icon="receipt" title="Fare and seats" accent="pink" description="Only flights that are switched on and have seats left show on the website.">
        <div className="grid gap-5 sm:grid-cols-4">
          <AdminTextField label="Offer fare per person (₹)" name="fare_inr" type="number" min={1} required defaultValue={d?.fare_inr} />
          <AdminTextField label="Usual fare (₹, optional)" name="market_fare_inr" type="number" min={1} hint="Shown struck through to show the saving." defaultValue={d?.market_fare_inr ?? undefined} />
          <AdminTextField label="Seats available" name="seats_available" type="number" min={0} max={500} required defaultValue={d?.seats_available ?? 9} />
          <AdminSelectField label="Cabin" name="cabin" options={CABINS} placeholder="Economy" defaultValue={d?.cabin ?? ""} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <AdminTextField label="PNR (team only)" name="pnr" maxLength={10} placeholder="ABC123" hint="Never shown on the website." defaultValue={d?.pnr} />
          <AdminTextField label="Fare name" name="fare_label" placeholder="Special fare" hint="e.g. Group fare, Saver, Flexi" defaultValue={d?.fare_label} />
          <AdminTextField label="Baggage" name="baggage" placeholder="Check-in 30 kg · Cabin 7 kg" defaultValue={d?.baggage} />
        </div>
        <AdminTextAreaField label="Notes for travellers (optional)" name="notes" rows={2} maxLength={300} placeholder="Meal included. Name changes not allowed." defaultValue={d?.notes} />
        <div className="flex flex-wrap gap-8">
          <AdminCheckboxField label="Refundable" name="refundable" defaultChecked={d?.refundable ?? false} />
          <AdminCheckboxField label="Show on the website" name="active" defaultChecked={d?.active ?? true} hint="Untick to hide without deleting." />
        </div>
      </SectionCard>

      <div className="sticky bottom-5 z-10">
        <div className="admin-glass admin-glow-ring flex items-center justify-between rounded-2xl px-6 py-4">
          <p className="hidden text-xs text-admin-text-3 sm:block">
            Goes live on /flights as soon as you save.
          </p>
          <AdminButton type="submit" size="lg" className="ml-auto">
            {submitLabel}
          </AdminButton>
        </div>
      </div>
    </AdminActionForm>
  );
}

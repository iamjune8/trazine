import { AdminButton } from "@/components/admin/ui/AdminButton";
import { AdminCheckboxField } from "@/components/admin/ui/AdminField";
import { formatLongDate } from "@/lib/flights/dates";
import { ageOn, paxTypeLabel, type PaxType } from "@/lib/flights/booking/rules";
import { countryName } from "@/lib/flights/booking/countries";
import type { Tables } from "@/lib/supabase/types";
import { saveTicketNumbers } from "./actions";

type Passenger = Tables<"flight_booking_passengers">;
type Leg = { readonly label: string; readonly flightNumber: string; readonly departDate: string };

const TH = "px-4 py-2.5 text-left text-xs font-medium uppercase tracking-[0.12em] text-admin-text-3";
const TD = "px-4 py-3 align-top text-sm text-admin-text";

/**
 * Passport details for the team (as the airline needs them), and, once the
 * booking is paid, the airline e-ticket numbers for each passenger and flight.
 */
export function BookingPassengers({
  bookingId,
  passengers,
  legs,
  confirmed,
}: {
  bookingId: string;
  passengers: readonly Passenger[];
  legs: readonly Leg[];
  confirmed: boolean;
}) {
  const saveNumbers = saveTicketNumbers.bind(null, bookingId);
  const sorted = [...passengers].sort((a, b) => a.position - b.position);

  return (
    <div>
      <div className="overflow-x-auto" data-clarity-mask="True">
        <table className="w-full min-w-[48rem] border-collapse">
          <thead className="border-b border-admin-border-soft">
            <tr>
              {["#", "Passenger", "Date of birth", "Nationality", "Passport", "Issued", "Expires"].map((label) => (
                <th key={label} scope="col" className={TH}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => (
              <tr key={p.id} className="border-b border-admin-border-soft last:border-0">
                <td className={`${TD} text-admin-text-3`}>{p.position}</td>
                <td className={TD}>
                  <span className="font-medium">
                    {p.title} {p.first_name} {p.last_name}
                  </span>
                  <span className="block text-xs text-admin-text-3">{paxTypeLabel(p.pax_type as PaxType)}</span>
                </td>
                <td className={TD}>
                  {formatLongDate(p.date_of_birth)}
                  {legs[0] ? (
                    <span className="block text-xs text-admin-text-3">
                      Age {ageOn(p.date_of_birth, legs[0].departDate)} on the flight
                    </span>
                  ) : null}
                </td>
                <td className={TD}>{countryName(p.nationality)}</td>
                <td className={`${TD} font-mono tracking-wider`}>{p.passport_number}</td>
                <td className={TD}>{formatLongDate(p.passport_issue_date)}</td>
                <td className={TD}>{formatLongDate(p.passport_expiry_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {confirmed ? (
        <form action={saveNumbers} className="mt-6 border-t border-admin-border-soft pt-6">
          <h3 className="text-sm font-semibold text-admin-text">Airline e-ticket numbers</h3>
          <p className="mt-1 text-xs text-admin-text-3">
            Add them when the airline issues them. Until then the ticket shows &ldquo;Being issued&rdquo;.
          </p>
          <div className="mt-4 space-y-3">
            {sorted.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-3">
                <span className="w-56 text-sm text-admin-text">
                  {p.title} {p.first_name} {p.last_name}
                </span>
                {legs.map((leg, legIndex) => (
                  <label key={legIndex} className="flex items-center gap-2 text-xs text-admin-text-3">
                    {leg.label} {leg.flightNumber}
                    <input
                      name={`ticket-${p.id}-${legIndex}`}
                      defaultValue={p.ticket_numbers[legIndex] ?? ""}
                      maxLength={20}
                      placeholder="e.g. 2202369151"
                      className="h-9 w-44 rounded-lg border border-admin-border bg-white/[0.03] px-2.5 font-mono text-sm uppercase tracking-wider text-admin-text placeholder:normal-case placeholder:tracking-normal placeholder:text-admin-text-3"
                    />
                  </label>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <AdminCheckboxField name="send_email" label="Email the updated ticket to the traveller" defaultChecked />
            <AdminButton type="submit" variant="outline" size="sm">
              Save ticket numbers
            </AdminButton>
          </div>
        </form>
      ) : null}
    </div>
  );
}

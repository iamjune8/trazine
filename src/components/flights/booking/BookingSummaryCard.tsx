import { Icon } from "@/components/ui/Icon";
import { formatDuration, formatInr, formatStops } from "@/lib/flights/format";
import { formatShortDate } from "@/lib/flights/dates";
import type { FlightFare } from "@/lib/flights/types";

function LegSummary({ fare, label }: { fare: FlightFare; label: string }) {
  return (
    <div className="border-b border-line pb-4 last:border-0 last:pb-0">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">
        {label} · {formatShortDate(fare.departDate)}
      </p>
      <p className="mt-1.5 font-semibold text-ink">
        {fare.originCode} <span className="text-brass-deep">→</span> {fare.destinationCode}
        <span className="font-normal text-ink-3">
          {" "}
          · {fare.airlineName} {fare.flightNumber}
        </span>
      </p>
      <p className="mt-0.5 text-sm text-ink-2">
        {fare.departTime} – {fare.arriveTime}
        {fare.arriveDayOffset > 0 ? <sup className="text-danger"> +{fare.arriveDayOffset}</sup> : null} ·{" "}
        {formatDuration(fare.durationMinutes)} · {formatStops(fare.stops, fare.via)}
      </p>
      <p className="mt-1 text-xs text-ink-3">
        {fare.cabin} · {fare.refundable ? "Refundable" : "Non-refundable"}
        {fare.baggage ? ` · ${fare.baggage}` : ""}
      </p>
    </div>
  );
}

/** The flights, travellers and price being requested, beside the form. */
export function BookingSummaryCard({
  fares,
  adults,
  childCount,
}: {
  fares: readonly FlightFare[];
  adults: number;
  childCount: number;
}) {
  const seats = adults + childCount;
  const total = fares.reduce((sum, fare) => sum + fare.fareInr, 0) * seats;

  return (
    <aside className="rounded-2xl border border-line bg-paper p-5 sm:p-6 lg:sticky lg:top-28">
      <h2 className="text-base font-semibold text-ink">Your flights</h2>
      <div className="mt-4 space-y-4">
        {fares.map((fare, index) => (
          <LegSummary key={fare.id} fare={fare} label={index === 0 ? "Departure" : "Return"} />
        ))}
      </div>

      <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
        {fares.map((fare, index) => (
          <div key={fare.id} className="flex justify-between gap-4">
            <dt className="text-ink-2">
              {index === 0 ? "Departure" : "Return"} fare × {seats}
            </dt>
            <dd className="tabular-nums text-ink">{formatInr(fare.fareInr * seats)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-line pt-3 text-base font-semibold">
          <dt className="text-ink">Total</dt>
          <dd className="tabular-nums text-ink">{formatInr(total)}</dd>
        </div>
      </dl>
      <p className="mt-1 text-xs text-ink-3">
        {adults} adult{adults === 1 ? "" : "s"}
        {childCount > 0 ? `, ${childCount} child${childCount === 1 ? "" : "ren"}` : ""}
      </p>

      <ul className="mt-5 space-y-2.5 rounded-xl bg-paper-2 p-4 text-sm text-ink-2">
        <li className="flex gap-2.5">
          <Icon name="phone" size={16} className="mt-0.5 shrink-0 text-brass-deep" />
          We call you to confirm the seats and the final fare.
        </li>
        <li className="flex gap-2.5">
          <Icon name="wallet" size={16} className="mt-0.5 shrink-0 text-brass-deep" />
          You pay our team directly. Nothing is charged online.
        </li>
        <li className="flex gap-2.5">
          <Icon name="receipt" size={16} className="mt-0.5 shrink-0 text-brass-deep" />
          Your ticket with the airline PNR follows once payment is received.
        </li>
      </ul>
    </aside>
  );
}

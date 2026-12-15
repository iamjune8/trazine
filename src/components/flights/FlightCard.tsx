import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { formatDuration, formatInr, formatStops } from "@/lib/flights/format";
import { addDaysISO, formatShortDate } from "@/lib/flights/dates";
import type { FlightFare } from "@/lib/flights/types";

const LOW_SEATS = 5;

/**
 * One flight in the results, laid out like a fare grid row: airline, the
 * departure → arrival line, fare and the action. Presentational only; the
 * parent decides whether the action books straight away or selects.
 */
export function FlightCard({
  fare,
  actionLabel,
  onAction,
  selected = false,
}: {
  fare: FlightFare;
  actionLabel: string;
  onAction: () => void;
  selected?: boolean;
}) {
  const arriveDate = addDaysISO(fare.departDate, fare.arriveDayOffset);
  const saving = fare.marketFareInr ? fare.marketFareInr - fare.fareInr : 0;

  return (
    <article
      className={cn(
        "overflow-hidden rounded-2xl border bg-paper transition-[border-color,box-shadow] duration-200",
        selected
          ? "border-brass shadow-[0_0_0_2px_var(--color-brass)]"
          : "border-line hover:border-line-2 hover:shadow-[0_12px_30px_-18px_rgba(0,0,0,0.35)]",
      )}
    >
      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[11rem_1fr_auto] lg:items-center lg:gap-8">
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-sm font-bold tracking-wide text-brass-light"
            aria-hidden="true"
          >
            {fare.airlineCode || fare.airlineName.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-ink">{fare.airlineName}</p>
            <p className="truncate text-sm text-ink-3">{fare.flightNumber}</p>
          </div>
        </div>

        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-5">
          <div>
            <p className="text-2xl font-semibold tabular-nums text-ink sm:text-[1.75rem]">{fare.departTime}</p>
            <p className="text-sm font-medium text-ink-2">{fare.originCode}</p>
            <p className="text-xs text-ink-3">{formatShortDate(fare.departDate)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-medium text-ink-2">{formatDuration(fare.durationMinutes)}</p>
            <div className="relative my-1.5 h-px bg-line-2" aria-hidden="true">
              <span className="absolute -left-0.5 -top-[3px] h-[7px] w-[7px] rounded-full border-2 border-ink bg-paper" />
              {fare.stops > 0 ? (
                <span className="absolute left-1/2 -top-[3px] h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-brass" />
              ) : null}
              <span className="absolute -right-0.5 -top-[3px] h-[7px] w-[7px] rounded-full bg-ink" />
            </div>
            <p className={cn("text-xs", fare.stops === 0 ? "text-success" : "text-ink-3")}>
              {formatStops(fare.stops, fare.via)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold tabular-nums text-ink sm:text-[1.75rem]">
              {fare.arriveTime}
              {fare.arriveDayOffset > 0 ? (
                <sup className="ml-0.5 text-xs font-semibold text-danger">+{fare.arriveDayOffset}</sup>
              ) : null}
            </p>
            <p className="text-sm font-medium text-ink-2">{fare.destinationCode}</p>
            <p className="text-xs text-ink-3">{formatShortDate(arriveDate)}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line pt-4 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
          <div className="lg:text-right">
            {fare.marketFareInr ? (
              <p className="text-sm text-ink-3 line-through">{formatInr(fare.marketFareInr)}</p>
            ) : null}
            <p className="text-2xl font-bold tabular-nums text-ink">{formatInr(fare.fareInr)}</p>
            <p className="text-xs text-ink-3">per person · {fare.fareLabel}</p>
          </div>
          <button
            type="button"
            onClick={onAction}
            aria-pressed={selected || undefined}
            className={cn(
              "inline-flex min-h-[46px] min-w-[7.5rem] cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold uppercase tracking-[0.12em] transition-colors duration-200",
              selected ? "bg-ink text-brass-light" : "bg-brass text-ink hover:bg-ink hover:text-brass-light",
            )}
          >
            {selected ? <Icon name="check" size={16} /> : null}
            {actionLabel}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line bg-paper-2 px-5 py-3 text-xs sm:px-6">
        <span className={cn("font-medium", fare.refundable ? "text-success" : "text-ink-3")}>
          {fare.refundable ? "Refundable" : "Non-refundable"}
        </span>
        {fare.baggage ? (
          <span className="inline-flex items-center gap-1.5 text-ink-2">
            <Icon name="suitcase" size={13} />
            {fare.baggage}
          </span>
        ) : null}
        {fare.notes ? <span className="text-ink-3">{fare.notes}</span> : null}
        {saving > 0 ? (
          <span className="rounded-full bg-brass/20 px-2.5 py-1 font-semibold text-ink">
            Save {formatInr(saving)}
          </span>
        ) : null}
        <span
          className={cn(
            "ml-auto font-semibold",
            fare.seatsAvailable <= LOW_SEATS ? "text-danger" : "text-ink-2",
          )}
        >
          {fare.seatsAvailable <= LOW_SEATS
            ? `Only ${fare.seatsAvailable} seat${fare.seatsAvailable === 1 ? "" : "s"} left`
            : `${fare.seatsAvailable} seats left`}
        </span>
      </div>
    </article>
  );
}

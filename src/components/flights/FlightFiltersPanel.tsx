"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TIME_BUCKETS } from "@/lib/flights/format";
import { EMPTY_FILTERS, toggle, type FlightFilters, type StopsFilter } from "@/lib/flights/filter";

const STOP_OPTIONS: readonly { id: StopsFilter; label: string }[] = [
  { id: "0", label: "Non-stop" },
  { id: "1", label: "1 stop" },
  { id: "2+", label: "2+ stops" },
];

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line py-5 first:border-t-0 first:pt-0">
      <legend className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">{title}</legend>
      <div className="space-y-1">{children}</div>
    </fieldset>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex min-h-[36px] cursor-pointer items-center gap-3 text-sm text-ink-2 hover:text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-[18px] w-[18px] cursor-pointer rounded border-line-2 accent-[var(--color-ink)]"
      />
      {label}
    </label>
  );
}

/** Left-hand filters for the results. Empty groups mean "any". */
export function FlightFiltersPanel({
  filters,
  onChange,
  airlines,
}: {
  filters: FlightFilters;
  onChange: (next: FlightFilters) => void;
  airlines: readonly string[];
}) {
  const active =
    filters.stops.length + filters.times.length + filters.airlines.length + (filters.refundableOnly ? 1 : 0);

  return (
    <div className="rounded-2xl border border-line bg-paper p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="font-semibold text-ink">Filters</p>
        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTERS)}
          disabled={active === 0}
          className={cn(
            "min-h-[36px] cursor-pointer text-sm font-medium text-brass-deep hover:underline disabled:cursor-default disabled:text-ink-3 disabled:no-underline",
          )}
        >
          Reset all
        </button>
      </div>

      <Group title="Stops">
        {STOP_OPTIONS.map((option) => (
          <Check
            key={option.id}
            label={option.label}
            checked={filters.stops.includes(option.id)}
            onChange={() => onChange({ ...filters, stops: toggle(filters.stops, option.id) })}
          />
        ))}
      </Group>

      <Group title="Departure time">
        <div className="grid grid-cols-2 gap-2">
          {TIME_BUCKETS.map((bucket) => {
            const on = filters.times.includes(bucket.id);
            return (
              <button
                key={bucket.id}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ ...filters, times: toggle(filters.times, bucket.id) })}
                className={cn(
                  "min-h-[44px] cursor-pointer rounded-xl border px-2 text-xs font-medium transition-colors",
                  on ? "border-ink bg-ink text-brass-light" : "border-line-2 text-ink-2 hover:border-ink",
                )}
              >
                {bucket.label}
              </button>
            );
          })}
        </div>
      </Group>

      {airlines.length > 1 ? (
        <Group title="Airlines">
          {airlines.map((airline) => (
            <Check
              key={airline}
              label={airline}
              checked={filters.airlines.includes(airline)}
              onChange={() => onChange({ ...filters, airlines: toggle(filters.airlines, airline) })}
            />
          ))}
        </Group>
      ) : null}

      <Group title="Fare type">
        <Check
          label="Refundable only"
          checked={filters.refundableOnly}
          onChange={() => onChange({ ...filters, refundableOnly: !filters.refundableOnly })}
        />
      </Group>
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { travellersLabel, type Travellers } from "@/data/searchOptions";

/**
 * The cells of the search card: each is its own bordered box with the label
 * sitting on the top border, a large bold value and a hint line, in the
 * style of a booking site's search row. Every cell wraps a native control
 * (select, date or text input), so the phone's own picker opens on tap and
 * screen readers get a real labelled form field.
 */

const CELL =
  "group relative flex min-h-[74px] flex-col justify-center gap-0.5 rounded-xl border border-line-2 bg-paper px-4 pb-2.5 pt-3.5 text-left sm:min-h-[96px] sm:px-5 shadow-[0_1px_2px_rgba(12,26,99,0.06)] transition-[border-color,box-shadow,transform] duration-200 hover:border-navy-line hover:shadow-[0_12px_22px_-14px_rgba(12,26,99,0.45)] motion-safe:hover:-translate-y-0.5 focus-within:border-navy focus-within:shadow-[0_0_0_3px_rgba(20,42,140,0.12)]";
const CAPTION =
  "absolute -top-2.5 left-3 flex items-center gap-1 bg-paper px-1.5 text-[0.8125rem] font-semibold leading-5 text-ink-2";
const VALUE =
  "w-full min-w-0 cursor-pointer appearance-none truncate bg-transparent font-display leading-tight text-ink outline-none placeholder:text-ink-3/70";
const HINT = "truncate text-[0.8125rem] text-ink-3 sm:text-sm";

function Caption({ children, chevron = true }: { children: ReactNode; chevron?: boolean }) {
  return (
    <span className={CAPTION}>
      {children}
      {chevron ? <Icon name="chevron-down" size={14} className="text-navy" aria-hidden="true" /> : null}
    </span>
  );
}

export function SelectCell({
  label,
  value,
  options,
  onChange,
  hint,
  placeholder,
  className,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={cn(CELL, className)}>
      <Caption>{label}</Caption>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(VALUE, "text-[1.2rem] sm:text-[1.3rem] xl:text-[1.4rem]")}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {hint ? <span className={HINT}>{hint}</span> : null}
    </label>
  );
}

export function TextCell({
  label,
  value,
  onChange,
  suggestions,
  placeholder,
  hint,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: readonly string[];
  placeholder: string;
  hint?: string;
  className?: string;
}) {
  const listId = useId();
  return (
    <label className={cn(CELL, className)}>
      <Caption chevron={false}>{label}</Caption>
      <input
        type="text"
        value={value}
        list={listId}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        className={cn(VALUE, "cursor-text text-[1.2rem] sm:text-[1.3rem] xl:text-[1.4rem]")}
      />
      <datalist id={listId}>
        {suggestions.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
      {hint ? <span className={HINT}>{hint}</span> : null}
    </label>
  );
}

export function DateCell({
  label,
  value,
  onChange,
  min,
  hint,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min: string;
  hint?: string;
  className?: string;
}) {
  const parts = dateParts(value);
  return (
    <label className={cn(CELL, "cursor-pointer", className)}>
      <Caption>{label}</Caption>
      <span aria-hidden="true" className="font-display flex items-baseline gap-1.5 leading-tight text-ink">
        {parts ? (
          <>
            <span className="text-[1.55rem] sm:text-[1.85rem]">{parts.day}</span>
            <span className="text-base sm:text-lg">{parts.rest}</span>
          </>
        ) : (
          <span className="text-base text-ink-3">Pick a date</span>
        )}
      </span>
      {/* The real control covers the cell but is invisible: the big date above
          is what shows, and a tap or click anywhere opens the native picker. */}
      <input
        type="date"
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        onClick={openPicker}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-xl opacity-0"
      />
      {hint ? <span className={HINT}>{hint}</span> : null}
    </label>
  );
}

/** "2027-01-05" → { day: "5", rest: "Jan ’27" } for the big date display. */
function dateParts(iso: string): { day: string; rest: string } | null {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return null;
  const monthName = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-IN", {
    month: "short",
    timeZone: "UTC",
  });
  return { day: String(day), rest: `${monthName} ’${String(year).slice(2)}` };
}

/** Opens the browser's date picker on a click anywhere in the cell. */
function openPicker(event: MouseEvent<HTMLInputElement>) {
  try {
    event.currentTarget.showPicker();
  } catch {
    // Older browsers have no showPicker; the native control still opens on tap.
  }
}

function Counter({
  label,
  note,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  note: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const button =
    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line-2 text-navy transition-colors hover:border-navy hover:bg-navy-soft disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex items-center justify-between gap-6 py-3">
      <div>
        <p className="font-bold text-ink">{label}</p>
        <p className="text-sm text-ink-3">{note}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={button}
          onClick={() => onChange(value - 1)}
          disabled={value <= min}
          aria-label={`Fewer ${label.toLowerCase()}`}
        >
          <Icon name="minus" size={16} />
        </button>
        <span className="w-5 text-center font-bold tabular-nums text-ink" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          className={button}
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          aria-label={`More ${label.toLowerCase()}`}
        >
          <Icon name="plus" size={16} />
        </button>
      </div>
    </div>
  );
}

type CabinChoice = {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
};

/** Travellers, and optionally the cabin class, in one cell with a pop-over. */
export function TravellersCell({
  value,
  onChange,
  hint,
  cabin,
  className,
}: {
  value: Travellers;
  onChange: (value: Travellers) => void;
  hint?: string;
  cabin?: CabinChoice;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const total = value.adults + value.children;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(CELL, "w-full cursor-pointer")}
      >
        <Caption>{cabin ? "Travellers & class" : "Travellers"}</Caption>
        <span className="font-display text-[1.2rem] leading-tight text-ink sm:text-[1.3rem] xl:text-[1.4rem]">
          {total} <span className="text-base sm:text-lg">{total === 1 ? "Traveller" : "Travellers"}</span>
        </span>
        <span className={cn(HINT, cabin && "font-semibold uppercase tracking-[0.04em]")}>
          {cabin ? cabin.value : (hint ?? travellersLabel(value))}
        </span>
      </button>

      {open ? (
        <div
          id={panelId}
          className="absolute right-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-2.5rem))] rounded-2xl border border-line bg-paper p-5 shadow-[0_24px_50px_-20px_rgba(12,26,99,0.4)]"
        >
          <div className="divide-y divide-line">
            <Counter
              label="Adults"
              note="12 years and over"
              value={value.adults}
              min={1}
              max={20}
              onChange={(adults) => onChange({ ...value, adults })}
            />
            <Counter
              label="Children"
              note="Under 12"
              value={value.children}
              min={0}
              max={10}
              onChange={(children) => onChange({ ...value, children })}
            />
          </div>
          {cabin ? (
            <div className="mt-2 border-t border-line pt-4">
              <p className="font-bold text-ink">Cabin class</p>
              <div className="mt-3">
                <ChoicePills name="Cabin class" options={cabin.options} value={cabin.value} onChange={cabin.onChange} />
              </div>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-4 w-full cursor-pointer rounded-xl bg-brass py-3 text-sm font-bold text-ink transition-colors hover:bg-brass-light"
          >
            Done
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** A row of radio-style single-choice options, like "One way / Round trip". */
export function ChoicePills<T extends string>({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const checked = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(option)}
            className={cn(
              "inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-3.5 text-[0.9375rem] font-bold transition-colors",
              checked ? "bg-navy-soft text-navy" : "text-ink-2 hover:bg-paper-2 hover:text-ink",
            )}
          >
            <span
              className={cn(
                "flex h-[18px] w-[18px] items-center justify-center rounded-full border-2",
                checked ? "border-navy" : "border-ink-3/60",
              )}
              aria-hidden="true"
            >
              {checked ? <span className="h-2 w-2 rounded-full bg-navy" /> : null}
            </span>
            {option}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The yellow search button. It is the last item of the cell grid: a full-width
 * bar on phones, a tall block at the end of the row on wide screens.
 */
export function SearchButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button
      type="submit"
      className={cn(
        "inline-flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-linear-to-b from-brass-light to-brass px-6 text-base font-extrabold uppercase tracking-[0.06em] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_14px_30px_-14px_rgba(176,128,0,0.85)] transition-[transform,box-shadow] duration-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_18px_34px_-14px_rgba(176,128,0,0.95)] motion-safe:hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] sm:text-lg xl:min-h-[96px]",
        className,
      )}
    >
      <Icon name="search" size={20} />
      {children}
    </button>
  );
}

/** Lays the cells out as a grid of separate boxes. Columns are set by the caller. */
export function CellRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-x-3 gap-y-5 sm:gap-x-4", className)}>{children}</div>;
}

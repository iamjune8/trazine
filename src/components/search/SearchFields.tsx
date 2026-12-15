"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { travellersLabel, type Travellers } from "@/data/searchOptions";

/**
 * The cells of the homepage search bar: a small caption, a large value and a
 * hint line, in the style of a booking site's search row. Every cell wraps a
 * native control (select, date or text input), so the phone's own picker
 * opens on tap and screen readers get a real labelled form field.
 */

const CELL =
  "group relative flex min-h-[76px] flex-col justify-center gap-0.5 px-4 py-3 text-left sm:min-h-[104px] sm:gap-1 sm:px-5 sm:py-4 transition-colors duration-200 hover:bg-paper-2 focus-within:bg-paper-2";
const CAPTION = "flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-3";
const VALUE =
  "w-full min-w-0 cursor-pointer appearance-none truncate bg-transparent font-display leading-tight text-ink outline-none placeholder:text-ink-3/70";
const HINT = "hidden truncate text-sm text-ink-3 sm:block";

function Caption({ children, chevron = true }: { children: ReactNode; chevron?: boolean }) {
  return (
    <span className={CAPTION}>
      {children}
      {chevron ? <Icon name="chevron-down" size={14} className="text-brass" aria-hidden="true" /> : null}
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
        className={cn(VALUE, "text-[1.3rem] sm:text-[1.5rem]")}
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
        className={cn(VALUE, "cursor-text text-[1.25rem] sm:text-[1.35rem]")}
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
  return (
    <label className={cn(CELL, className)}>
      <Caption>{label}</Caption>
      <input
        type="date"
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        className={cn(VALUE, "text-[1.15rem]")}
      />
      {hint ? <span className={HINT}>{hint}</span> : null}
    </label>
  );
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
    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line-2 text-ink transition-colors hover:border-brass disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex items-center justify-between gap-6 py-3">
      <div>
        <p className="font-medium text-ink">{label}</p>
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
        <span className="w-5 text-center font-medium tabular-nums text-ink" aria-live="polite">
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

export function TravellersCell({
  value,
  onChange,
  hint,
  className,
}: {
  value: Travellers;
  onChange: (value: Travellers) => void;
  hint?: string;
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
        <Caption>Travellers</Caption>
        <span className="font-display text-[1.3rem] leading-tight text-ink sm:text-[1.5rem]">
          {total} <span className="text-lg">{total === 1 ? "Traveller" : "Travellers"}</span>
        </span>
        <span className={HINT}>{hint ?? travellersLabel(value)}</span>
      </button>

      {open ? (
        <div
          id={panelId}
          className="absolute right-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-2.5rem))] rounded-2xl border border-line bg-paper p-5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.45)]"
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
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-3 w-full cursor-pointer rounded-full bg-ink py-3 text-sm font-medium uppercase tracking-[0.14em] text-paper transition-colors hover:bg-ink-2"
          >
            Done
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** A row of pill-shaped single-choice options, like "One way / Round trip". */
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
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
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
              "inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
              checked
                ? "border-brass bg-brass/10 text-ink"
                : "border-line-2 text-ink-2 hover:border-brass/60",
            )}
          >
            <span
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded-full border",
                checked ? "border-brass bg-brass" : "border-line-2",
              )}
              aria-hidden="true"
            >
              {checked ? <span className="h-1.5 w-1.5 rounded-full bg-paper" /> : null}
            </span>
            {option}
          </button>
        );
      })}
    </div>
  );
}

/** The big search button that sits over the bottom edge of the card. */
export function SearchButton({ children }: { children: ReactNode }) {
  return (
    <div className="relative z-10 -mb-7 mt-6 flex justify-center">
      <button
        type="submit"
        className="inline-flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-3 whitespace-nowrap rounded-full bg-brass px-8 text-base sm:w-auto sm:px-12 font-semibold uppercase tracking-[0.16em] text-ink shadow-[0_14px_30px_-12px_rgba(245,184,0,0.7)] transition-[transform,background-color] duration-200 hover:bg-brass-light active:scale-[0.98] lg:px-16 sm:text-lg"
      >
        <Icon name="search" size={20} />
        {children}
      </button>
    </div>
  );
}

/** Wraps cells into the bordered row. Columns are set by the caller. */
export function CellRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "grid divide-y divide-line rounded-2xl border border-line-2 bg-paper sm:divide-y-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Plain labelled inputs for the booking form. Each shows its own error
 * under the field and links it with aria-describedby, so screen readers
 * read the problem with the field.
 */

const CONTROL =
  "mt-1.5 block min-h-[48px] w-full rounded-xl border bg-paper px-4 text-[0.95rem] text-ink outline-none transition-colors duration-150 placeholder:text-ink-3 focus:border-ink focus:ring-2 focus:ring-brass/40";

type Common = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
};

function Frame({ id, label, error, hint, className, children }: Common & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) return `${id}-error`;
  return hint ? `${id}-hint` : undefined;
}

export function TextField({
  value,
  onChange,
  type = "text",
  autoComplete,
  inputMode,
  maxLength,
  uppercase = false,
  ...common
}: Common & {
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel";
  maxLength?: number;
  uppercase?: boolean;
}) {
  return (
    <Frame {...common}>
      <input
        id={common.id}
        name={common.id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        spellCheck={false}
        aria-invalid={common.error ? true : undefined}
        aria-describedby={describedBy(common.id, common.error, common.hint)}
        className={cn(CONTROL, uppercase && "uppercase", common.error ? "border-danger" : "border-line-2")}
      />
    </Frame>
  );
}

export function DateField({
  value,
  onChange,
  min,
  max,
  ...common
}: Common & { value: string; onChange: (value: string) => void; min?: string; max?: string }) {
  return (
    <Frame {...common}>
      <input
        id={common.id}
        name={common.id}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={common.error ? true : undefined}
        aria-describedby={describedBy(common.id, common.error, common.hint)}
        className={cn(CONTROL, common.error ? "border-danger" : "border-line-2")}
      />
    </Frame>
  );
}

export function SelectField({
  value,
  onChange,
  options,
  placeholder,
  ...common
}: Common & {
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <Frame {...common}>
      <select
        id={common.id}
        name={common.id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={common.error ? true : undefined}
        aria-describedby={describedBy(common.id, common.error, common.hint)}
        className={cn(CONTROL, "cursor-pointer pr-10", common.error ? "border-danger" : "border-line-2")}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Frame>
  );
}

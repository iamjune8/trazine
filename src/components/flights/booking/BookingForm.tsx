"use client";

import { useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { Turnstile } from "@/components/ui/Turnstile";
import { trackEvent } from "@/lib/analytics";
import { paxTypeAt } from "@/lib/flights/booking/rules";
import {
  PASSENGER_FIELDS,
  bookingRequestSchema,
  checkBookingRequest,
  issuesToFieldErrors,
  passengerFieldKey,
  type PassengerField,
} from "@/lib/flights/booking/schema";
import type { CountryOption } from "@/lib/flights/booking/countries";
import { TextField } from "./fields";
import { EMPTY_PASSENGER, PassengerFieldset, type PassengerDraft } from "./PassengerFieldset";

type Errors = Readonly<Record<string, string>>;

const FIX_DETAILS = "Please fix the highlighted details.";

type ApiResult = { ok: true; ticketUrl: string } | { ok: false; error?: string; errors?: Record<string, string> };

/** Field keys in the order they appear, so the first problem gets focus. */
function fieldOrder(count: number): string[] {
  const passengerKeys = Array.from({ length: count }, (_, index) =>
    PASSENGER_FIELDS.map((field) => passengerFieldKey(index, field)),
  ).flat();
  return [...passengerKeys, "contactEmail", "contactPhone", "consent"];
}

/** "passengers.0.firstName" → "p0-firstName"; contact fields use their own key. */
function inputIdFor(key: string): string {
  const match = /^passengers\.(\d+)\.(\w+)$/.exec(key);
  return match ? `p${match[1]}-${match[2]}` : key;
}

function without(errors: Errors, key: string): Errors {
  if (!(key in errors)) return errors;
  return Object.fromEntries(Object.entries(errors).filter(([k]) => k !== key));
}

export function BookingForm({
  outboundFareId,
  returnFareId,
  adults,
  childCount,
  totalInr,
  countries,
  today,
  firstFlightDate,
  lastFlightDate,
}: {
  outboundFareId: string;
  returnFareId: string | null;
  adults: number;
  childCount: number;
  totalInr: number;
  countries: readonly CountryOption[];
  today: string;
  firstFlightDate: string;
  lastFlightDate: string;
}) {
  const count = adults + childCount;
  const paxTypes = Array.from({ length: count }, (_, index) => paxTypeAt(index, adults));

  const [passengers, setPassengers] = useState<readonly PassengerDraft[]>(() => paxTypes.map(() => EMPTY_PASSENGER));
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileKey, setTurnstileKey] = useState(0);
  const honeypotRef = useRef<HTMLInputElement>(null);
  // The "fix the highlighted details" note goes once every highlighted field is fixed.
  const shownFormError = formError === FIX_DETAILS && Object.keys(errors).length === 0 ? "" : formError;
  const turnstileOn = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

  function updatePassenger(index: number, field: PassengerField, value: string) {
    setPassengers((current) => current.map((p, i) => (i === index ? { ...p, [field]: value } : p)));
    setErrors((current) => without(current, passengerFieldKey(index, field)));
  }

  function showErrors(next: Errors) {
    setErrors(next);
    const first = fieldOrder(count).find((key) => key in next);
    if (first) requestAnimationFrame(() => document.getElementById(inputIdFor(first))?.focus());
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const request = {
      outboundFareId,
      returnFareId,
      adults,
      children: childCount,
      contactEmail: email,
      contactPhone: phone,
      consent,
      company: honeypotRef.current?.value ?? "",
      passengers: passengers.map((p, index) => ({ ...p, paxType: paxTypes[index] })),
    };
    // Same checks as the server, so mistakes show at once without using up a security check.
    const parsed = bookingRequestSchema.safeParse(request);
    const localErrors = parsed.success
      ? checkBookingRequest(parsed.data, { today, firstFlightDate, lastFlightDate })
      : issuesToFieldErrors(parsed.error);
    if (Object.keys(localErrors).length > 0) {
      showErrors(localErrors);
      setFormError(localErrors.passengers ?? FIX_DETAILS);
      return;
    }

    if (turnstileOn && !turnstileToken) {
      setFormError("Please complete the security check above the button.");
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch("/api/flight-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...request, turnstileToken: turnstileToken ?? undefined }),
      });
      const result = (await response.json()) as ApiResult;

      if (result.ok) {
        trackEvent("flight_booking_request", { value: totalInr, currency: "INR", travellers: count });
        window.location.assign(result.ticketUrl);
        return;
      }

      // Turnstile tokens are single use: get a fresh one for the next try.
      setTurnstileToken(null);
      setTurnstileKey((key) => key + 1);
      if (result.errors && Object.keys(result.errors).length > 0) {
        showErrors(result.errors);
        setFormError(result.errors.passengers ?? FIX_DETAILS);
      } else {
        setFormError(result.error ?? "Something went wrong. Please try again.");
      }
      setSubmitting(false);
    } catch {
      setFormError("We couldn't reach the server. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate data-clarity-mask="True" className="space-y-6">
      <input
        ref={honeypotRef}
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden"
      />

      {passengers.map((passenger, index) => (
        <PassengerFieldset
          key={index}
          index={index}
          paxType={paxTypes[index]}
          value={passenger}
          errors={errors}
          countries={countries}
          today={today}
          onChange={(field, value) => updatePassenger(index, field, value)}
        />
      ))}

      <fieldset className="rounded-2xl border border-line bg-paper p-5 sm:p-6">
        <legend className="sr-only">Contact details</legend>
        <p aria-hidden="true" className="mb-5 border-b border-line pb-3 text-base font-semibold text-ink">
          Contact details
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="contactEmail"
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(value) => {
              setEmail(value);
              setErrors((current) => without(current, "contactEmail"));
            }}
            maxLength={200}
            error={errors.contactEmail}
            hint="Your ticket link is sent here."
          />
          <TextField
            id="contactPhone"
            label="Mobile number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(value) => {
              setPhone(value);
              setErrors((current) => without(current, "contactPhone"));
            }}
            maxLength={20}
            error={errors.contactPhone}
            hint="We call this number to confirm the seats and take payment."
          />
        </div>
      </fieldset>

      <div className="rounded-2xl border border-line bg-paper p-5 sm:p-6">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-2">
          <input
            id="consent"
            type="checkbox"
            checked={consent}
            onChange={(event) => {
              setConsent(event.target.checked);
              setErrors((current) => without(current, "consent"));
            }}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-ink"
          />
          <span>
            The names and passport details above match the passports exactly. I understand the seats are confirmed
            only once payment is received, and the fare rules shown apply.
          </span>
        </label>
        {errors.consent ? (
          <p id="consent-error" className="mt-2 text-sm text-danger">
            {errors.consent}
          </p>
        ) : null}

        <div className="mt-5">
          <Turnstile key={turnstileKey} onVerify={setTurnstileToken} onExpire={() => setTurnstileToken(null)} />
        </div>

        {shownFormError ? (
          <p role="alert" className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
            {shownFormError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brass px-8 text-sm font-semibold uppercase tracking-[0.12em] text-ink transition-colors duration-200 hover:bg-ink hover:text-brass-light disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {submitting ? "Sending…" : "Send booking request"}
          {submitting ? null : <Icon name="arrow-right" size={16} />}
        </button>
        <p className="mt-3 text-xs text-ink-3">Nothing is charged online. We call you to confirm before you pay.</p>
      </div>
    </form>
  );
}

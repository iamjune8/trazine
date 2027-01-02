"use client";

import { useRef, useState } from "react";
import { TextField, SelectField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Turnstile } from "@/components/ui/Turnstile";
import { trackEvent, trackConversion } from "@/lib/analytics";
import { trackMetaEvent } from "@/lib/meta-pixel";
import { useSiteSettings } from "@/components/site/SiteSettingsContext";
import { hasErrors, validateInquiry, type FieldErrors, type InquiryInput } from "@/lib/inquiryValidation";
import { TRAVEL_MONTHS, travelDateForMonth } from "@/lib/travelMonth";

type Status = "idle" | "submitting" | "success" | "error";

/** The fields this form asks for; the rest of the enquiry is filled in below. */
type Contact = Pick<InquiryInput, "name" | "phone" | "email">;

function buildInquiry(contact: Contact, destination: string, month: string, source: string): InquiryInput {
  return {
    ...contact,
    destination,
    adults: "2",
    children: "0",
    accommodation: "Not specified yet",
    nights: "7",
    travelDate: travelDateForMonth(month),
    transfers: "Not specified yet",
    // The shared endpoint caps this field at 5 characters (built for
    // "Yes"/"No"), so a longer placeholder here would just get
    // silently truncated — "No" is also the safe default assumption
    // for a fresh lead who hasn't gone through the full form.
    flightBooked: "No",
    source,
  };
}

/**
 * The short form Google Ads landing pages need: name, phone, email, and an
 * optional travel month — everything the main site's EnquiryForm asks for
 * beyond that (nights, hotel comfort, transfers, flights already booked)
 * is useful detail but not worth the extra friction on a paid-traffic page
 * whose whole job is to not lose the click.
 *
 * Posts to the same `/api/inquiries` endpoint the full form uses, so leads
 * land in the same admin inbox — the fields this form doesn't ask about are
 * filled with honest placeholders ("Not specified yet") rather than left
 * blank, since the shared endpoint's validation (src/lib/inquiry.ts) is
 * intentionally not duplicated or loosened just for this page.
 */
export function LpEnquiryForm({ destination, source }: { destination: string; source: string }) {
  const settings = useSiteSettings();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [month, setMonth] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileKey, setTurnstileKey] = useState(0);
  const captchaRequired = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

  /** Clears a field's message as soon as the visitor starts correcting it. */
  function clearError(field: keyof Contact) {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Re-entrancy guard — see the matching comment in EnquiryForm.tsx: the
    // submit button's `disabled` lags one render behind this handler
    // starting, so a fast double-click can invoke it twice before that
    // commit. `status` is read fresh on every render, closing that race.
    if (status === "submitting") return;
    setServerError(null);

    // Same checks as the server, so a mistake is shown on its own field
    // instead of coming back as a failed send.
    const inquiry = buildInquiry({ name, phone, email }, destination, month, source);
    const nextErrors = validateInquiry(inquiry);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const form = event.currentTarget;
      setTimeout(() => {
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      }, 0);
      return;
    }
    if (captchaRequired && !turnstileToken) {
      setServerError("Please complete the verification check below, then send again.");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...inquiry,
          company: honeypotRef.current?.value ?? "",
          turnstileToken,
        }),
      });

      if (!response.ok) throw new Error(`Request failed (${response.status})`);

      trackEvent("generate_lead", { source, destination });
      trackConversion(process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_LEAD, { email, phone });
      // Meta's own, independent Lead event — see src/lib/meta-pixel.ts.
      trackMetaEvent("Lead");
      setStatus("success");
    } catch {
      setStatus("error");
      // Turnstile tokens are single use: get a fresh one for the next try.
      setTurnstileToken(null);
      setTurnstileKey((key) => key + 1);
      setServerError(
        "We couldn't send that just now. Please try again, or call us directly.",
      );
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-none border border-line-2 bg-paper p-8 text-center" role="status">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-brass text-brass-deep">
          <Icon name="check" size={26} />
        </span>
        <h3 className="font-display mt-6 text-2xl text-ink">Thank you — that&rsquo;s with us.</h3>
        <p className="mx-auto mt-3 max-w-sm text-ink-2">
          Our team will call within one working day. If your dates are tight,
          call {settings.phone} directly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate data-clarity-mask="True" className="w-full">
      <input
        ref={honeypotRef}
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      <div className="space-y-5">
        <TextField
          label="Your name"
          name="name"
          required
          value={name}
          error={errors.name}
          onChange={(e) => {
            setName(e.target.value);
            clearError("name");
          }}
          placeholder="e.g. Ananya Deshmukh"
        />
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          required
          value={phone}
          error={errors.phone}
          onChange={(e) => {
            setPhone(e.target.value);
            clearError("phone");
          }}
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          required
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearError("email");
          }}
        />
        <SelectField
          label="Preferred travel month"
          name="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          options={TRAVEL_MONTHS}
          placeholder="Not sure yet"
        />
      </div>

      {serverError ? (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {serverError}
        </p>
      ) : null}

      <Turnstile
        key={turnstileKey}
        onVerify={(token) => setTurnstileToken(token)}
        onExpire={() => setTurnstileToken(null)}
      />

      <Button
        type="submit"
        size="lg"
        withArrow
        disabled={status === "submitting"}
        className="mt-7 w-full"
      >
        {status === "submitting" ? "Sending…" : `Get my ${destination} itinerary`}
      </Button>

      <p className="mt-4 text-center text-xs text-ink-3">
        No obligation. We reply within one working day.
      </p>
    </form>
  );
}

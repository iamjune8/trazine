import { paxTypeLabel, titlesFor, type PaxType } from "@/lib/flights/booking/rules";
import { passengerFieldKey, type PassengerField } from "@/lib/flights/booking/schema";
import type { CountryOption } from "@/lib/flights/booking/countries";
import { DateField, SelectField, TextField } from "./fields";

export type PassengerDraft = Readonly<Record<PassengerField, string>>;

export const EMPTY_PASSENGER: PassengerDraft = {
  title: "",
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  nationality: "IN",
  passportNumber: "",
  passportIssueDate: "",
  passportExpiryDate: "",
};

/** One passenger's names and passport details, exactly as on the passport. */
export function PassengerFieldset({
  index,
  paxType,
  value,
  errors,
  countries,
  today,
  onChange,
}: {
  index: number;
  paxType: PaxType;
  value: PassengerDraft;
  errors: Readonly<Record<string, string>>;
  countries: readonly CountryOption[];
  today: string;
  onChange: (field: PassengerField, value: string) => void;
}) {
  const id = (field: PassengerField) => `p${index}-${field}`;
  const error = (field: PassengerField) => errors[passengerFieldKey(index, field)];
  const titleOptions = titlesFor(paxType).map((title) => ({ value: title, label: title }));
  const countryOptionsList = countries.map((country) => ({ value: country.code, label: country.name }));

  return (
    <fieldset className="rounded-2xl border border-line bg-paper p-5 sm:p-6">
      <legend className="sr-only">
        Passenger {index + 1}, {paxTypeLabel(paxType)}
      </legend>
      <div aria-hidden="true" className="mb-5 flex items-baseline justify-between gap-3 border-b border-line pb-3">
        <p className="text-base font-semibold text-ink">Passenger {index + 1}</p>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">
          {paxTypeLabel(paxType)}
          {paxType === "child" ? " · 2–11 years" : " · 12+ years"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[8.5rem_1fr_1fr]">
        <SelectField
          id={id("title")}
          label="Title"
          value={value.title}
          onChange={(v) => onChange("title", v)}
          options={titleOptions}
          placeholder="Select"
          error={error("title")}
        />
        <TextField
          id={id("firstName")}
          label="First and middle name"
          value={value.firstName}
          onChange={(v) => onChange("firstName", v)}
          autoComplete={index === 0 ? "given-name" : "off"}
          maxLength={40}
          uppercase
          error={error("firstName")}
        />
        <TextField
          id={id("lastName")}
          label="Last name"
          value={value.lastName}
          onChange={(v) => onChange("lastName", v)}
          autoComplete={index === 0 ? "family-name" : "off"}
          maxLength={40}
          uppercase
          error={error("lastName")}
          hint="Exactly as printed on the passport."
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <DateField
          id={id("dateOfBirth")}
          label="Date of birth"
          value={value.dateOfBirth}
          onChange={(v) => onChange("dateOfBirth", v)}
          max={today}
          error={error("dateOfBirth")}
        />
        <SelectField
          id={id("nationality")}
          label="Nationality"
          value={value.nationality}
          onChange={(v) => onChange("nationality", v)}
          options={countryOptionsList}
          error={error("nationality")}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <TextField
          id={id("passportNumber")}
          label="Passport number"
          value={value.passportNumber}
          onChange={(v) => onChange("passportNumber", v)}
          autoComplete="off"
          maxLength={14}
          uppercase
          error={error("passportNumber")}
        />
        <DateField
          id={id("passportIssueDate")}
          label="Passport issue date"
          value={value.passportIssueDate}
          onChange={(v) => onChange("passportIssueDate", v)}
          max={today}
          error={error("passportIssueDate")}
        />
        <DateField
          id={id("passportExpiryDate")}
          label="Passport expiry date"
          value={value.passportExpiryDate}
          onChange={(v) => onChange("passportExpiryDate", v)}
          min={today}
          error={error("passportExpiryDate")}
        />
      </div>
    </fieldset>
  );
}

import { destinations } from "@/data/destinations";

export { hasErrors, todayISO, validateInquiry } from "./inquiryValidation";
export type { FieldErrors, InquiryInput } from "./inquiryValidation";

export const destinationOptions = [
  ...destinations.map((d) => d.name),
  "Somewhere else / not sure yet",
];

export const accommodationOptions = ["3-star", "4-star", "5-star", "Not sure yet"];

export const transferOptions = ["Shared", "Private"];

export const flightBookedOptions = ["Yes", "No"];

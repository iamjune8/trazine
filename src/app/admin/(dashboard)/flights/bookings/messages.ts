/** Wording and codes shared by the booking admin pages and their actions. */

export const PAYMENT_METHODS = ["UPI", "Bank transfer", "Card", "Cash", "Other"] as const;

const ERROR_CODES: Readonly<Record<string, string>> = {
  not_enough_seats_outbound: "seats-out",
  not_enough_seats_return: "seats-return",
  booking_not_open: "not-open",
  booking_already_cancelled: "already-cancelled",
  booking_not_found: "missing",
};

/** Database error message → short code for the URL. */
export function bookingErrorCode(message: string): string {
  return ERROR_CODES[message] ?? "save";
}

export const ERROR_TEXT: Readonly<Record<string, string>> = {
  "seats-out": "Not enough seats left on the departure flight. Add seats to that fare first, then mark it paid.",
  "seats-return": "Not enough seats left on the return flight. Add seats to that fare first, then mark it paid.",
  "not-open": "This booking isn't waiting for payment any more.",
  "already-cancelled": "This booking is already cancelled.",
  "not-cancelled": "Cancel the booking before deleting it.",
  missing: "This booking no longer exists.",
  payment: "Enter the amount received and how it was paid.",
  "pnr-missing": "Add the airline PNR to the flight fare first (Edit fare), then mark it paid: the ticket shows it.",
  "ticket-format": "Ticket numbers can only have letters, numbers and hyphens (up to 20).",
  notes: "Notes can be at most 2,000 characters.",
  save: "Something went wrong saving that. Please try again.",
};

export const SAVED_TEXT: Readonly<Record<string, string>> = {
  paid: "Payment recorded, seats taken off the flight and the ticket issued.",
  cancelled: "Booking cancelled.",
  tickets: "Ticket numbers saved.",
  resent: "Ticket link sent again.",
  notes: "Notes saved.",
};

export const EMAIL_TEXT: Readonly<Record<string, string>> = {
  traveller: "The traveller has been emailed their ticket link.",
  team: "The ticket email went to your team inbox to forward (traveller emails start once travzine.in is verified in Resend).",
  failed: "The ticket email couldn't be sent. Copy the ticket link from this page and share it with the traveller.",
  skipped: "",
};

export const STATUS_LABEL: Readonly<Record<string, { label: string; tone: "warning" | "success" | "neutral" }>> = {
  requested: { label: "Awaiting payment", tone: "warning" },
  confirmed: { label: "Paid", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { getBookableFares } from "@/lib/content/flights";
import { todayIndiaISO } from "@/lib/flights/dates";
import { requestOrigin } from "@/lib/requestOrigin";
import { bookingRequestSchema, checkBookingRequest, issuesToFieldErrors, type BookingRequest } from "@/lib/flights/booking/schema";
import { generateBookingReference, generateTicketToken } from "@/lib/flights/booking/codes";
import { sendBookingRequestToTeam } from "@/lib/flights/booking/emails";
import type { FlightTicket } from "@/lib/flights/booking/ticket";
import type { FlightFare } from "@/lib/flights/types";

/**
 * A visitor's flight booking request: the chosen fare(s), passenger
 * passport details and contact details. Nothing is charged here. The team
 * calls back, takes payment and marks the booking paid in admin, which
 * issues the ticket.
 *
 * The database function create_flight_booking() re-checks the fares and
 * seats and prices the booking itself; this route adds the human-friendly
 * checks (ages, passport validity) and the bot check.
 */

type Failure = { ok: false; error?: string; errors?: Record<string, string> };

function fail(status: number, body: Omit<Failure, "ok">) {
  return NextResponse.json({ ok: false, ...body } satisfies Failure, { status });
}

const UNAVAILABLE = "This flight is no longer available with enough seats. Please pick another flight.";

const RPC_ERRORS: Readonly<Record<string, { status: number; error: string }>> = {
  fare_unavailable: { status: 409, error: UNAVAILABLE },
  not_enough_seats: { status: 409, error: UNAVAILABLE },
  too_many_requests: { status: 429, error: "We've had several requests from you in the last hour. Please call us instead." },
  invalid_passengers: { status: 422, error: "Some passenger details don't look right. Please check them and try again." },
  invalid_travellers: { status: 422, error: "Please choose between 1 and 9 travellers." },
};

async function createBooking(request: BookingRequest) {
  const supabase = createPublicClient();
  const passengers = request.passengers.map((p) => ({
    pax_type: p.paxType,
    title: p.title,
    first_name: p.firstName,
    last_name: p.lastName,
    date_of_birth: p.dateOfBirth,
    nationality: p.nationality,
    passport_number: p.passportNumber,
    passport_issue_date: p.passportIssueDate,
    passport_expiry_date: p.passportExpiryDate,
  }));

  // A clash on the 8-character reference is rare; try a fresh one.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const reference = generateBookingReference();
    const token = generateTicketToken();
    const { error } = await supabase.rpc("create_flight_booking", {
      p_reference: reference,
      p_ticket_token: token,
      p_outbound_fare_id: request.outboundFareId,
      p_return_fare_id: request.returnFareId,
      p_adults: request.adults,
      p_children: request.children,
      p_contact_email: request.contactEmail,
      p_contact_phone: request.contactPhone,
      p_passengers: passengers,
    });
    if (!error) return { ok: true as const, reference, token };
    if (error.code !== "23505") return { ok: false as const, error };
  }
  return { ok: false as const, error: { code: "23505", message: "reference_clash" } };
}

function requestTicket(request: BookingRequest, fares: readonly FlightFare[], reference: string): FlightTicket {
  const seats = request.adults + request.children;
  return {
    reference,
    status: "requested",
    adults: request.adults,
    children: request.children,
    outboundFareInr: fares[0].fareInr,
    returnFareInr: fares[1]?.fareInr ?? null,
    totalInr: fares.reduce((sum, fare) => sum + fare.fareInr, 0) * seats,
    amountPaidInr: null,
    phoneLastDigits: request.contactPhone.slice(-4),
    createdAt: new Date().toISOString(),
    paidAt: null,
    legs: fares.map((fare) => ({ ...fare, pnr: "" })),
    passengers: [],
  };
}

export async function POST(httpRequest: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = (await httpRequest.json()) as Record<string, unknown>;
  } catch {
    return fail(400, { error: "Malformed request body." });
  }

  // Honeypot: pretend it worked so bots don't learn anything.
  if (typeof payload.company === "string" && payload.company.trim() !== "") {
    return NextResponse.json({ ok: true, ticketUrl: "/flights" }, { status: 201 });
  }

  const verified = await verifyTurnstileToken(
    payload.turnstileToken,
    httpRequest.headers.get("x-forwarded-for") ?? undefined,
  );
  if (!verified) return fail(400, { error: "Verification failed. Please try again." });

  const parsed = bookingRequestSchema.safeParse(payload);
  if (!parsed.success) return fail(422, { errors: issuesToFieldErrors(parsed.error) });
  const request = parsed.data;

  const fareIds = [request.outboundFareId, request.returnFareId].filter((id): id is string => id !== null);
  const fares = await getBookableFares(fareIds);
  const seats = request.adults + request.children;
  if (fares.length !== fareIds.length || fares.some((fare) => fare.seatsAvailable < seats)) {
    return fail(409, { error: UNAVAILABLE });
  }

  const checks = checkBookingRequest(request, {
    today: todayIndiaISO(),
    firstFlightDate: fares[0].departDate,
    lastFlightDate: fares[fares.length - 1].departDate,
  });
  if (Object.keys(checks).length > 0) return fail(422, { errors: { ...checks } });

  const created = await createBooking(request);
  if (!created.ok) {
    const known = RPC_ERRORS[created.error.message];
    if (known) return fail(known.status, { error: known.error });
    console.error("[flight-bookings] failed to save", created.error.code, created.error.message);
    return fail(500, { error: "We couldn't save your booking. Please try again or call us." });
  }

  const origin = await requestOrigin();
  const lead = request.passengers[0];
  await sendBookingRequestToTeam({
    ticket: requestTicket(request, fares, created.reference),
    leadPassenger: `${lead.title} ${lead.firstName} ${lead.lastName}`,
    contactEmail: request.contactEmail,
    contactPhone: request.contactPhone,
    adminUrl: `${origin}/admin/flights/bookings?ref=${created.reference}`,
  });

  return NextResponse.json(
    { ok: true, reference: created.reference, ticketUrl: `/ticket/${created.token}` },
    { status: 201 },
  );
}

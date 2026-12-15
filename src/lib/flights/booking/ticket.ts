import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import type { Tables } from "@/lib/supabase/types";
import { isTicketToken } from "./codes";
import { PAX_TYPES, TITLES } from "./rules";

/** What a ticket shows. Built from get_flight_ticket() or, in admin, from the tables. */

export const BOOKING_STATUSES = ["requested", "confirmed", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

const legSchema = z.object({
  airline_name: z.string(),
  airline_code: z.string(),
  flight_number: z.string(),
  origin_code: z.string(),
  origin_city: z.string(),
  destination_code: z.string(),
  destination_city: z.string(),
  depart_date: z.string(),
  depart_time: z.string(),
  arrive_time: z.string(),
  arrive_day_offset: z.number(),
  duration_minutes: z.number(),
  stops: z.number(),
  via: z.string(),
  cabin: z.string(),
  refundable: z.boolean(),
  baggage: z.string(),
  pnr: z.string(),
});

const passengerSchema = z.object({
  title: z.enum(TITLES),
  first_name: z.string(),
  last_name: z.string(),
  pax_type: z.enum(PAX_TYPES),
  ticket_numbers: z.array(z.string()),
});

const ticketSchema = z.object({
  reference: z.string(),
  status: z.enum(BOOKING_STATUSES),
  adults: z.number(),
  children: z.number(),
  outbound_fare_inr: z.number(),
  return_fare_inr: z.number().nullable(),
  total_inr: z.number(),
  amount_paid_inr: z.number().nullable(),
  phone_last_digits: z.string(),
  created_at: z.string(),
  paid_at: z.string().nullable(),
  legs: z.array(legSchema),
  passengers: z.array(passengerSchema),
});

type LegRow = z.infer<typeof legSchema>;
type PassengerRow = z.infer<typeof passengerSchema>;

export type TicketLeg = {
  readonly airlineName: string;
  readonly airlineCode: string;
  readonly flightNumber: string;
  readonly originCode: string;
  readonly originCity: string;
  readonly destinationCode: string;
  readonly destinationCity: string;
  readonly departDate: string;
  readonly departTime: string;
  readonly arriveTime: string;
  readonly arriveDayOffset: number;
  readonly durationMinutes: number;
  readonly stops: number;
  readonly via: string;
  readonly cabin: string;
  readonly refundable: boolean;
  readonly baggage: string;
  /** Empty until payment is confirmed. */
  readonly pnr: string;
};

export type TicketPassenger = {
  readonly title: (typeof TITLES)[number];
  readonly firstName: string;
  readonly lastName: string;
  readonly paxType: (typeof PAX_TYPES)[number];
  /** One per leg, in leg order; "" until the airline issues it. */
  readonly ticketNumbers: readonly string[];
};

export type FlightTicket = {
  readonly reference: string;
  readonly status: BookingStatus;
  readonly adults: number;
  readonly children: number;
  readonly outboundFareInr: number;
  readonly returnFareInr: number | null;
  readonly totalInr: number;
  readonly amountPaidInr: number | null;
  readonly phoneLastDigits: string;
  readonly createdAt: string;
  readonly paidAt: string | null;
  readonly legs: readonly TicketLeg[];
  readonly passengers: readonly TicketPassenger[];
};

function toLeg(row: LegRow): TicketLeg {
  return {
    airlineName: row.airline_name,
    airlineCode: row.airline_code,
    flightNumber: row.flight_number,
    originCode: row.origin_code,
    originCity: row.origin_city,
    destinationCode: row.destination_code,
    destinationCity: row.destination_city,
    departDate: row.depart_date,
    departTime: row.depart_time.slice(0, 5),
    arriveTime: row.arrive_time.slice(0, 5),
    arriveDayOffset: row.arrive_day_offset,
    durationMinutes: row.duration_minutes,
    stops: row.stops,
    via: row.via,
    cabin: row.cabin,
    refundable: row.refundable,
    baggage: row.baggage,
    pnr: row.pnr,
  };
}

function toPassenger(row: PassengerRow): TicketPassenger {
  return {
    title: row.title,
    firstName: row.first_name,
    lastName: row.last_name,
    paxType: row.pax_type,
    ticketNumbers: row.ticket_numbers,
  };
}

/** A visitor's ticket, by the private token in their link. Null if unknown. */
export async function getFlightTicket(token: string): Promise<FlightTicket | null> {
  if (!isTicketToken(token)) return null;

  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("get_flight_ticket", { p_ticket_token: token });

  if (error) {
    console.error("[ticket] lookup failed", error.message);
    return null;
  }
  if (data === null) return null;

  const parsed = ticketSchema.safeParse(data);
  if (!parsed.success) {
    console.error("[ticket] unexpected ticket shape", parsed.error.message);
    return null;
  }

  const row = parsed.data;
  return {
    reference: row.reference,
    status: row.status,
    adults: row.adults,
    children: row.children,
    outboundFareInr: row.outbound_fare_inr,
    returnFareInr: row.return_fare_inr,
    totalInr: row.total_inr,
    amountPaidInr: row.amount_paid_inr,
    phoneLastDigits: row.phone_last_digits,
    createdAt: row.created_at,
    paidAt: row.paid_at,
    legs: row.legs.map(toLeg),
    passengers: row.passengers.map(toPassenger),
  };
}

type BookingRow = Tables<"flight_bookings">;
type BookingPassengerRow = Tables<"flight_booking_passengers">;
type FareRow = Tables<"flight_fares">;

/** The same ticket, built in admin from the full rows (signed-in only). */
export function ticketFromRows(
  booking: BookingRow,
  passengers: readonly BookingPassengerRow[],
  fares: readonly FareRow[],
): FlightTicket {
  const confirmed = booking.status === "confirmed";
  const legFares = [booking.outbound_fare_id, booking.return_fare_id]
    .filter((id): id is string => id !== null)
    .map((id) => fares.find((fare) => fare.id === id))
    .filter((fare): fare is FareRow => fare !== undefined);

  return {
    reference: booking.reference,
    status: z.enum(BOOKING_STATUSES).catch("requested").parse(booking.status),
    adults: booking.adults,
    children: booking.children,
    outboundFareInr: booking.outbound_fare_inr,
    returnFareInr: booking.return_fare_inr,
    totalInr: booking.total_inr,
    amountPaidInr: booking.amount_paid_inr,
    phoneLastDigits: booking.contact_phone.slice(-4),
    createdAt: booking.created_at,
    paidAt: booking.paid_at,
    legs: legFares.map((fare) => toLeg({ ...fare, pnr: confirmed ? fare.pnr : "" })),
    passengers: [...passengers]
      .sort((a, b) => a.position - b.position)
      .map((row) =>
        toPassenger({
          title: z.enum(TITLES).parse(row.title),
          first_name: row.first_name,
          last_name: row.last_name,
          pax_type: z.enum(PAX_TYPES).parse(row.pax_type),
          ticket_numbers: confirmed ? row.ticket_numbers : [],
        }),
      ),
  };
}

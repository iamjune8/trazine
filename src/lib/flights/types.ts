/** Shared shapes for the agency's own flight fares (see the flight_fares table). */

export const CABINS = ["Economy", "Premium economy", "Business", "First"] as const;
export type Cabin = (typeof CABINS)[number];

export type FlightFare = {
  readonly id: string;
  readonly airlineName: string;
  readonly airlineCode: string;
  readonly flightNumber: string;
  readonly originCode: string;
  readonly originCity: string;
  readonly destinationCode: string;
  readonly destinationCity: string;
  /** YYYY-MM-DD, local to the departure airport. */
  readonly departDate: string;
  /** HH:MM, local to the departure airport. */
  readonly departTime: string;
  /** HH:MM, local to the arrival airport. */
  readonly arriveTime: string;
  /** 0 = same day, 1 = next day, 2 = two days later. */
  readonly arriveDayOffset: number;
  readonly durationMinutes: number;
  readonly stops: number;
  readonly via: string;
  readonly cabin: string;
  readonly fareLabel: string;
  readonly fareInr: number;
  readonly marketFareInr: number | null;
  readonly seatsAvailable: number;
  readonly refundable: boolean;
  readonly baggage: string;
  readonly notes: string;
};

/** One route that currently has seats, for the "routes on offer" lists. */
export type LiveRoute = {
  readonly originCode: string;
  readonly originCity: string;
  readonly destinationCode: string;
  readonly destinationCity: string;
  readonly lowestFareInr: number;
  readonly nextDate: string;
  readonly dates: number;
};

/** Cheapest fare on each date near the searched one, for the date strip. */
export type DateFare = { readonly date: string; readonly lowestFareInr: number };

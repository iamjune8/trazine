import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Layout";
import { Icon } from "@/components/ui/Icon";
import { BookingForm } from "@/components/flights/booking/BookingForm";
import { BookingSummaryCard } from "@/components/flights/booking/BookingSummaryCard";
import { getBookableFares } from "@/lib/content/flights";
import { countryOptions } from "@/lib/flights/booking/countries";
import { todayIndiaISO } from "@/lib/flights/dates";
import { flightSearchHref, parseFlightBooking } from "@/lib/flights/params";
import type { FlightFare } from "@/lib/flights/types";

// Seats change all the time; always check them fresh.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Passenger details",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function searchHrefFor(fares: readonly FlightFare[], adults: number, children: number): string {
  if (fares.length === 0) return "/flights";
  return flightSearchHref({
    from: fares[0].originCode,
    to: fares[0].destinationCode,
    date: fares[0].departDate,
    return: fares[1]?.departDate,
    adults,
    children,
  });
}

function Unavailable({ backHref }: { backHref: string }) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-line bg-paper p-8 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-paper-2 text-ink-2">
        <Icon name="plane" size={22} />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-ink">This flight is no longer available</h2>
      <p className="mt-2 text-sm text-ink-2">
        It may have sold out or departed, or there aren&rsquo;t enough seats left for everyone. Pick another flight
        from the latest results.
      </p>
      <Link
        href={backHref}
        className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-brass px-6 text-sm font-bold text-ink transition-colors hover:bg-brass-light"
      >
        <Icon name="chevron-left" size={16} />
        Back to flights
      </Link>
    </div>
  );
}

export default async function BookFlightPage({ searchParams }: Props) {
  const booking = parseFlightBooking(await searchParams);
  const fareIds = booking ? [booking.out, booking.ret].filter((id): id is string => Boolean(id)) : [];
  const fares = await getBookableFares(fareIds);
  const seats = booking ? booking.adults + booking.children : 0;
  const available =
    booking !== null && fares.length === fareIds.length && fares.every((fare) => fare.seatsAvailable >= seats);
  const backHref = searchHrefFor(fares, booking?.adults ?? 1, booking?.children ?? 0);

  return (
    <>
      <section className="bg-navy pb-10 pt-8 sm:pt-10">
        <Container size="wide">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm text-paper/60 transition-colors hover:text-paper"
          >
            <Icon name="chevron-left" size={15} />
            Back to flights
          </Link>
          <h1 className="font-display mt-4 text-[clamp(1.8rem,3.6vw,2.6rem)] leading-tight text-paper">
            Passenger details
          </h1>
          <p className="mt-2 max-w-2xl text-paper/70">
            Enter each traveller exactly as on their passport. We call you to confirm, and your ticket with the airline
            PNR follows once payment is received.
          </p>
        </Container>
      </section>

      <section className="bg-paper-2 pb-20 pt-10 sm:pt-12">
        <Container size="wide">
          {available && booking ? (
            <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
              <BookingForm
                outboundFareId={booking.out}
                returnFareId={booking.ret ?? null}
                adults={booking.adults}
                childCount={booking.children}
                totalInr={fares.reduce((sum, fare) => sum + fare.fareInr, 0) * seats}
                countries={countryOptions()}
                today={todayIndiaISO()}
                firstFlightDate={fares[0].departDate}
                lastFlightDate={fares[fares.length - 1].departDate}
              />
              <div className="order-first lg:order-none">
                <BookingSummaryCard fares={fares} adults={booking.adults} childCount={booking.children} />
              </div>
            </div>
          ) : (
            <Unavailable backHref={backHref} />
          )}
        </Container>
      </section>
    </>
  );
}

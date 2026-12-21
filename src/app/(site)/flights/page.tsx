import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Layout";
import { Icon } from "@/components/ui/Icon";
import { EnquireButton } from "@/components/enquiry/EnquireButton";
import { FlightSearch } from "@/components/search/FlightSearch";
import { airportOptions, labelFor } from "@/components/search/airports";
import { FlightResults } from "@/components/flights/FlightResults";
import { DateStrip } from "@/components/flights/DateStrip";
import { LiveRoutesList } from "@/components/flights/LiveRoutesList";
import { FareRequestButton } from "@/components/flights/FareRequestButton";
import { HowFlightBookingWorks } from "@/components/flights/HowFlightBookingWorks";
import { CollapsibleSearch } from "@/components/flights/CollapsibleSearch";
import { getDateFares, getLiveRoutes, searchFlightFares } from "@/lib/content/flights";
import { flightSearchHref, parseFlightSearch, seatsNeeded, type FlightSearch as Search } from "@/lib/flights/params";
import { addDaysISO, formatLongDate, formatShortDate, todayIndiaISO } from "@/lib/flights/dates";
import { travellersLabel } from "@/data/searchOptions";
import { pageMetadata } from "@/lib/seo";
import { photo } from "@/lib/images";

// Seats change whenever the team updates them in admin, so results are
// always read fresh rather than from a cached copy.
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const searched = parseFlightSearch(await searchParams) !== null;
  const base = pageMetadata({
    title: "Discounted Flight Fares from Mumbai",
    description:
      "Agency fares on selected international flights from Mumbai, with live seat counts. Pick a flight and request the seats; our team confirms before you pay.",
    path: "/flights",
    image: {
      url: photo("aircraftWing"),
      width: 2400,
      height: 1594,
      alt: "Travel Magazine Tours & Travels — discounted flight fares from Mumbai. An aircraft wing above the clouds at sunrise.",
    },
  });
  // Individual searches are thin, fast-changing pages: keep them out of the index.
  return searched ? { ...base, robots: { index: false, follow: true } } : base;
}

function validSearch(search: Search | null, today: string): Search | null {
  return search && search.date >= today ? search : null;
}

export default async function FlightsPage({ searchParams }: Props) {
  const today = todayIndiaISO();
  const search = validSearch(parseFlightSearch(await searchParams), today);
  const routes = await getLiveRoutes();
  const options = airportOptions(routes);

  const results = search
    ? await Promise.all([
        searchFlightFares({ from: search.from, to: search.to, date: search.date, seats: seatsNeeded(search) }),
        search.return
          ? searchFlightFares({ from: search.to, to: search.from, date: search.return, seats: seatsNeeded(search) })
          : Promise.resolve(null),
        getDateFares({ from: search.from, to: search.to, date: search.date, seats: seatsNeeded(search) }),
      ])
    : null;

  const fromLabel = search ? labelFor(search.from, options) : "";
  const toLabel = search ? labelFor(search.to, options) : "";

  return (
    <>
      <section className="bg-navy pb-12 pt-8 sm:pt-10">
        <Container size="wide">
          <nav aria-label="Breadcrumb" className="text-sm text-paper/55">
            <Link href="/" className="transition-colors hover:text-paper">
              Home
            </Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span aria-current="page" className="text-paper">
              Flights
            </span>
          </nav>
          <h1 className="font-display mt-4 text-[clamp(1.9rem,4vw,3rem)] leading-tight text-paper">
            {search ? (
              <>
                {fromLabel} <span className="text-brass-light">→</span> {toLabel}
              </>
            ) : (
              <>
                Flights at <em className="text-brass-light">agency fares</em>, while seats last
              </>
            )}
          </h1>
          <p className="mt-3 max-w-2xl text-paper/70">
            {search
              ? `${formatLongDate(search.date)}${search.return ? ` – ${formatLongDate(search.return)}` : ""} · ${travellersLabel(search)} · ${search.cabin}`
              : "Discounted seats we hold on selected flights. Only flights that still have seats are shown."}
          </p>
          <CollapsibleSearch
            key={search ? flightSearchHref(search) : "empty"}
            collapsed={search !== null}
            summary={search ? `${search.from} → ${search.to} · ${formatShortDate(search.date)} · ${seatsNeeded(search)} traveller${seatsNeeded(search) === 1 ? "" : "s"}` : ""}
          >
            <FlightSearch
              key={search ? flightSearchHref(search) : "empty"}
              routes={routes}
              initial={search ?? undefined}
              submitLabel="Search"
            />
          </CollapsibleSearch>
        </Container>
      </section>

      <section className="bg-paper-2 pb-20 pt-14 sm:pt-16">
        <Container size="wide" className="space-y-10">
          {search && results ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-ink-2">
                  {results[0].length > 0
                    ? `${results[0].length} flight${results[0].length === 1 ? "" : "s"} with ${seatsNeeded(search)}+ seat${seatsNeeded(search) === 1 ? "" : "s"} on ${formatLongDate(search.date)}`
                    : `No discounted seats on ${formatLongDate(search.date)}`}
                </p>
                <div className="flex gap-2">
                  {search.date > today ? (
                    <Link
                      href={flightSearchHref({ ...search, date: addDaysISO(search.date, -1), return: undefined })}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-line-2 bg-paper px-4 text-sm font-medium text-ink hover:border-ink"
                    >
                      <Icon name="chevron-left" size={15} />
                      Previous day
                    </Link>
                  ) : null}
                  <Link
                    href={flightSearchHref({ ...search, date: addDaysISO(search.date, 1), return: undefined })}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-line-2 bg-paper px-4 text-sm font-medium text-ink hover:border-ink"
                  >
                    Next day
                    <Icon name="chevron-right" size={15} />
                  </Link>
                </div>
              </div>

              <DateStrip search={search} fares={results[2]} today={today} />

              {results[0].length > 0 ? (
                <FlightResults
                  outbound={{ title: `${search.from} → ${search.to}`, date: search.date, fares: results[0] }}
                  inbound={
                    search.return && results[1]
                      ? { title: `${search.to} → ${search.from}`, date: search.return, fares: results[1] }
                      : null
                  }
                  travellers={{ adults: search.adults, children: search.children }}
                />
              ) : (
                <div className="rounded-3xl border border-line bg-paper p-8 sm:p-10">
                  <h2 className="text-xl font-semibold text-ink">
                    No discounted seats for this search
                  </h2>
                  <p className="mt-2 max-w-2xl text-ink-2">
                    {results[2].length > 0
                      ? "There are seats on nearby dates; pick one above. Or ask us and we'll quote this date from the airlines."
                      : "We don't hold seats on this route right now. Ask us and a consultant will quote it from the airlines."}
                  </p>
                  <div className="mt-6">
                    <FareRequestButton search={search} fromLabel={fromLabel} toLabel={toLabel} />
                  </div>
                </div>
              )}

              {results[0].length === 0 ? (
                <LiveRoutesList routes={routes} title="Routes with seats right now" />
              ) : null}
            </>
          ) : routes.length > 0 ? (
            <LiveRoutesList routes={routes} title="Routes with discounted seats" />
          ) : (
            <div className="rounded-3xl border border-line bg-paper p-8 sm:p-10">
              <h2 className="text-xl font-semibold text-ink">New fares are being loaded</h2>
              <p className="mt-2 max-w-2xl text-ink-2">
                There are no discounted seats on sale at the moment. Tell us your route and dates and a
                consultant will quote it from the airlines.
              </p>
              <div className="mt-6">
                <EnquireButton source="flights-empty">Ask for a fare</EnquireButton>
              </div>
            </div>
          )}

          <HowFlightBookingWorks />
        </Container>
      </section>
    </>
  );
}

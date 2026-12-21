import { HeroSearch } from "@/components/search/HeroSearch";
import { WhatsNew } from "@/components/sections/WhatsNew";
import { getDestinations } from "@/lib/content/destinations";
import { getLiveRoutes } from "@/lib/content/flights";

/**
 * Homepage hero in the booking-site layout: a light backdrop, a short
 * headline, and the tabbed search card (flights, packages, visa, insurance
 * and forex) as the obvious next step. Flights go to the live fares on
 * /flights; the other tabs end in a short, pre-filled enquiry.
 */
export async function Hero() {
  const [destinations, flightRoutes] = await Promise.all([getDestinations(), getLiveRoutes()]);
  const destinationNames = destinations.map((destination) => destination.name);

  return (
    <>
      <section className="hero-backdrop relative isolate overflow-hidden">
        <div className="relative mx-auto w-full max-w-[84rem] px-4 pb-8 pt-7 sm:px-8 sm:pb-10 sm:pt-10 lg:px-12">
          <div className="animate-rise mb-6 max-w-3xl sm:mb-7">
            <h1 className="font-display text-[clamp(1.55rem,3.1vw,2.45rem)] text-ink">
              Tour packages, flights and visas from Mumbai
            </h1>
            <p className="mt-2 text-base text-ink-2 sm:text-lg">
              Holiday packages, air tickets, visas and travel insurance, booked through our office in Kurla West, Mumbai.
            </p>
          </div>

          {/* z-20: the animation gives this block its own stacking layer, and
              the travellers pop-over must sit above the ticker below it. */}
          <div className="animate-rise relative z-20" style={{ animationDelay: "0.12s" }}>
            <HeroSearch destinations={destinationNames} flightRoutes={flightRoutes} />
          </div>
        </div>
      </section>

      <WhatsNew routes={flightRoutes} />
    </>
  );
}

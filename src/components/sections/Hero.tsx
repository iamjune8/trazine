import Image from "next/image";
import { HeroSearch } from "@/components/search/HeroSearch";
import { WhatsNew } from "@/components/sections/WhatsNew";
import { getDestinations } from "@/lib/content/destinations";
import { getLiveRoutes } from "@/lib/content/flights";
import { photo, photoBlur } from "@/lib/images";

const HERO_PHOTO = "swissPeaksAboveCloud";

/**
 * Homepage hero in the booking-site layout, built in three layers so it has
 * depth: a rounded photo stage at the back, the tab bar and white search card
 * raised over its bottom edge, and the white page underneath. Flights go to
 * the live fares on /flights; the other tabs end in a short, pre-filled
 * enquiry.
 */
export async function Hero() {
  const [destinations, flightRoutes] = await Promise.all([getDestinations(), getLiveRoutes()]);
  const destinationNames = destinations.map((destination) => destination.name);

  return (
    <>
      {/* z-20 and overflow-x-clip: the travellers pop-over in the search card
          hangs below this section, so it must not be clipped at the bottom
          edge and must sit above the "What's new" ticker that follows. */}
      <section className="relative isolate z-20 overflow-x-clip bg-paper px-3 pt-3 sm:px-5 sm:pt-5 lg:px-8">
        <div className="relative mx-auto max-w-[92rem] overflow-hidden rounded-[1.75rem] bg-navy-deep">
          <div className="animate-ken-burns absolute inset-0">
            <Image
              src={photo(HERO_PHOTO, 2400)}
              alt="Snow peaks above a sea of cloud at sunrise in the Swiss Alps"
              fill
              // The LCP element on the homepage.
              preload
              sizes="100vw"
              quality={75}
              placeholder="blur"
              blurDataURL={photoBlur(HERO_PHOTO)}
              className="object-cover object-[center_40%]"
            />
          </div>
          <div className="hero-stage-scrim absolute inset-0" aria-hidden="true" />

          <div className="relative mx-auto w-full max-w-[84rem] px-4 pb-[10.5rem] pt-8 sm:px-8 sm:pb-[13.5rem] sm:pt-12 lg:px-12 lg:pt-14">
            <div className="animate-rise max-w-3xl">
              <p className="text-[0.8125rem] font-bold uppercase tracking-[0.14em] text-brass-light">
                Kurla West, Mumbai · Since 2020
              </p>
              <h1 className="mt-3 font-display text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.08] text-paper [text-wrap:balance]">
                Tour packages, flights and visas from Mumbai
              </h1>
              <p className="mt-3 max-w-2xl text-base text-paper/85 sm:text-lg">
                Holiday packages, air tickets, visas and travel insurance, booked through our office in Kurla West, Mumbai.
              </p>
            </div>
          </div>
        </div>

        {/* Raised over the stage's bottom edge by 9rem on phones and 11rem
            from sm up, inside the space the stage leaves free. z-10 lifts it,
            and the pop-over inside it, above the stage. */}
        <div
          className="animate-rise relative z-10 mx-auto -mt-[9rem] w-full max-w-[84rem] px-3 pb-10 sm:-mt-[11rem] sm:px-5 sm:pb-12 lg:px-6"
          style={{ animationDelay: "0.12s" }}
        >
          <HeroSearch destinations={destinationNames} flightRoutes={flightRoutes} />
        </div>
      </section>

      <WhatsNew routes={flightRoutes} />
    </>
  );
}

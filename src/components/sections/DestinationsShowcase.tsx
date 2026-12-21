import { Container, Section, SectionHeading } from "@/components/ui/Layout";
import { Stagger, StaggerItem, Reveal } from "@/components/motion/Reveal";
import { DestinationCard } from "@/components/DestinationCard";
import { ButtonLink } from "@/components/ui/Button";
import { getFeaturedDestinations } from "@/lib/content/destinations";

/**
 * The homepage destination grid.
 *
 * Deliberately mixes both tiers in one grid rather than splitting into two
 * sections here — that fuller treatment belongs to /destinations. Each card
 * carries a small tier pill instead, so a reader scanning the homepage still
 * sees the Premium/Easy distinction without the page committing to it twice.
 *
 * Cards enter as a wave rather than all at once — an 80ms stagger reads as one
 * considered movement, where a simultaneous fade reads as a page that simply
 * appeared. Every card lazy-loads: they sit below a full-bleed hero, so none
 * of them can be the LCP element.
 */
export async function DestinationsShowcase() {
  const featuredDestinations = await getFeaturedDestinations();

  return (
    <Section id="destinations">
      <Container>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Where we work"
            title="Two ways to travel, as many countries as you like"
            lede="Grand European circuits for the trip that deserves two weeks, or easy, affordable escapes across Asia and the Gulf for the one that doesn't. Both planned with the same care."
            className="md:max-w-2xl"
          />
          <Reveal delay={0.15} className="shrink-0">
            <ButtonLink href="/destinations" variant="outline" withArrow>
              All destinations
            </ButtonLink>
          </Reveal>
        </div>

        {/* Phones get one swipeable row instead of a stack of full-width
            cards (13 of them ran to about ten screens); sm and up keep the grid. */}
        <Stagger
          as="ul"
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-3 [scrollbar-width:none] sm:mx-0 sm:mt-16 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-x-8 sm:gap-y-14 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-20 lg:grid-cols-3"
        >
          {featuredDestinations.map((destination) => (
            <StaggerItem
              as="li"
              key={destination.slug}
              className="w-[74vw] max-w-[20rem] shrink-0 snap-start sm:w-auto sm:max-w-none"
            >
              <DestinationCard destination={destination} showTier />
            </StaggerItem>
          ))}
        </Stagger>
        <p className="mt-3 text-sm text-ink-3 sm:hidden" aria-hidden="true">
          Swipe for more destinations →
        </p>
      </Container>
    </Section>
  );
}

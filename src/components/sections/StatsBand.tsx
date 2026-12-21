import { Container } from "@/components/ui/Layout";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Counter } from "@/components/motion/Counter";
import { stats } from "@/data/services";

/**
 * Credibility row of white cards — placed right after the hero so the claim
 * of experience arrives before any request for the reader's details.
 *
 * The numbers count up once on entry; they are rendered as final values on the
 * server, so nothing here depends on JS to be correct.
 */
export function StatsBand() {
  return (
    <section className="bg-paper py-10 sm:py-14">
      <Container>
        <Stagger as="dl" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <StaggerItem
              key={stat.label}
              className="flex flex-col rounded-2xl border border-line bg-paper-2 px-5 py-5 sm:px-6 sm:py-6"
            >
              <dd className="font-display text-3xl text-navy sm:text-4xl">
                <Counter value={stat.value} suffix={stat.suffix} />
              </dd>
              <dt className="mt-2 max-w-[24ch] text-sm font-semibold leading-snug text-ink-2">
                {stat.label}
              </dt>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  );
}

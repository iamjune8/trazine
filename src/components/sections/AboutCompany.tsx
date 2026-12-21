import Link from "next/link";
import { Container, Section } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Icon } from "@/components/ui/Icon";

/** Plain company facts, each already stated on the About and Contact pages. */
const FACTS = [
  { label: "Office", value: "Kurla West, Mumbai" },
  { label: "Founded", value: "2020" },
  { label: "Services", value: "Holiday packages, air tickets, visas, travel insurance and forex" },
  { label: "Clients", value: "Families, groups, companies and travel partners" },
] as const;

/** Homepage introduction to the company: who it is, where, and what it does. */
export function AboutCompany() {
  return (
    <Section>
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
          <Reveal scale className="lg:col-span-5">
            <ParallaxImage
              image="officeInterior"
              alt="The office in Kurla West, with glass partitions and meeting rooms"
              aspect="aspect-[16/10] lg:aspect-[4/5]"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </Reveal>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal>
              <p className="eyebrow">About the company</p>
              <h2 className="font-display mt-5 text-[length:var(--step-h2)]">
                Travel Magazine Tours &amp; Travels
              </h2>
            </Reveal>

            <Reveal delay={0.1} className="prose-body mt-6 text-lg text-ink-2">
              <p>
                Travel Magazine Tours &amp; Travels is a travel company based in Kurla West,
                Mumbai. We arrange Premium Luxury tours across Europe and Easy &amp; Affordable
                holidays across Asia and the Gulf, together with the air tickets, visas, travel
                insurance and forex that go with them.
              </p>
              <p>
                Our team handles each booking from the first enquiry to the journey home, for
                families, groups, companies and travel partners.
              </p>
            </Reveal>

            <Reveal delay={0.16}>
              <dl className="mt-8 grid grid-cols-2 gap-3">
                {FACTS.map((fact) => (
                  <div key={fact.label} className="rounded-2xl border border-line bg-paper-2 px-4 py-3.5 sm:px-5 sm:py-4">
                    <dt className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-ink-3">
                      {fact.label}
                    </dt>
                    <dd className="mt-1 text-[0.9375rem] font-bold leading-snug text-ink sm:text-base">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={0.22} className="mt-8">
              <Link
                href="/about"
                className="link-underline group inline-flex min-h-[44px] items-center gap-3 font-bold text-brass-deep"
              >
                About the company
                <Icon
                  name="arrow-right"
                  size={17}
                  className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
                />
              </Link>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}

import Link from "next/link";
import { Container, Section, SectionHeading } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";

type TripLink = { readonly href: string; readonly label: string };
type TripGroup = { readonly heading: string; readonly links: readonly TripLink[] };

/**
 * Plain-text links to the pages people search for most, worded the way they
 * search. Search Console (Dec 2026) showed Kenya, Singapore, Saudi Arabia and
 * Kazakhstan drawing the most impressions, and two package pages sitting
 * "discovered, not indexed" with no link from the homepage. This block gives
 * every one of them a direct homepage link.
 */
const GROUPS: readonly TripGroup[] = [
  {
    heading: "Tour packages",
    links: [
      { href: "/packages/japan", label: "Japan tour package" },
      { href: "/packages/vietnam-getaway", label: "Vietnam getaway package" },
      { href: "/packages/thailand-phuket-krabi-festival", label: "Thailand Phuket & Krabi package" },
      { href: "/packages", label: "All tour packages" },
    ],
  },
  {
    heading: "From Mumbai",
    links: [
      { href: "/destinations/kenya", label: "Kenya safari packages" },
      { href: "/destinations/singapore", label: "Singapore tour packages" },
      { href: "/destinations/dubai", label: "Dubai tour packages" },
      { href: "/destinations/saudi-arabia", label: "Saudi Arabia tour packages" },
      { href: "/destinations/kazakhstan", label: "Kazakhstan tour packages" },
      { href: "/destinations/europe", label: "Europe tour packages" },
    ],
  },
  {
    heading: "Planning guides",
    links: [
      { href: "/guides/schengen-visa-from-india-guide", label: "Schengen visa from India" },
      { href: "/guides/schengen-travel-insurance-rules", label: "Schengen travel insurance rules" },
      { href: "/guides/how-many-countries-first-europe-trip", label: "How many countries on a first Europe trip" },
      { href: "/guides", label: "All guides" },
    ],
  },
];

export function PopularTrips() {
  return (
    <Section tone="paper-2">
      <Container>
        <SectionHeading
          eyebrow="Popular with travellers from Mumbai"
          title="Where people are planning to go"
          lede="The trips and guides our visitors look up most, in one place."
        />

        <div className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
          {GROUPS.map((group, index) => (
            <Reveal key={group.heading} delay={index * 0.08}>
              <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-ink-3">
                {group.heading}
              </h3>
              <ul className="mt-5 divide-y divide-line-2 border-y border-line-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex min-h-[48px] items-center justify-between gap-4 py-3 text-ink transition-colors hover:text-brass-deep"
                    >
                      <span>{link.label}</span>
                      <Icon
                        name="arrow-right"
                        size={16}
                        className="shrink-0 text-brass transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

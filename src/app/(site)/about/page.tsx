import type { Metadata } from "next";
import Link from "next/link";

import { pageMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { jsonLdScript } from "@/lib/utils";
import { MediaHeader } from "@/components/sections/MediaHeader";
import { CTABand } from "@/components/sections/CTABand";
import { StatsBand } from "@/components/sections/StatsBand";
import { Testimonials } from "@/components/sections/Testimonials";
import { Container, Section, SectionHeading } from "@/components/ui/Layout";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getSiteSettings } from "@/lib/content/siteSettings";
import { pageCard } from "@/lib/ogCards";
import { site } from "@/data/site";

export const metadata: Metadata = pageMetadata({
  title: "Travel Agency in Kurla West, Mumbai",
  description:
    "About Travel Magazine Tours & Travels, a Mumbai travel company in Kurla West arranging Europe tours, Asia and Gulf holidays, air tickets, visas and travel insurance since 2020.",
  path: "/about",
  image: pageCard("about", "Travel Magazine Tours & Travels — About: a Mumbai travel company since 2020."),
});

// Safety net alongside the admin's on-demand revalidatePath() calls: some
// hosts don't reliably honor on-demand revalidation across process restarts,
// so this guarantees admin edits (testimonials, etc.) surface within a
// minute regardless.
export const revalidate = 60;

/** Where a reader who now trusts the agency is most likely to go next. */
const destinationLinks = [
  { href: "/destinations/europe", label: "Europe tour packages from Mumbai" },
  { href: "/destinations/vietnam", label: "Vietnam tour packages from Mumbai" },
  { href: "/destinations/dubai", label: "Dubai tour packages from Mumbai" },
  { href: "/destinations/thailand", label: "Thailand tour packages from Mumbai" },
  { href: "/destinations/singapore", label: "Singapore tour packages from Mumbai" },
  { href: "/packages", label: "Fixed-departure packages" },
  { href: "/services", label: "Visa, flights and insurance" },
  { href: "/contact", label: "Contact our Kurla West office" },
] as const;

/** What the company does, one line each. Every item is a service on the site. */
const services: readonly { icon: IconName; title: string; body: string }[] = [
  {
    icon: "suitcase",
    title: "Holiday packages",
    body: "Premium Luxury tours across Europe and Easy & Affordable holidays across Asia and the Gulf, as fixed departures or private itineraries.",
  },
  {
    icon: "plane",
    title: "Air tickets",
    body: "International flight tickets from Mumbai, including discounted seats on selected routes.",
  },
  {
    icon: "stamp",
    title: "Visa assistance",
    body: "Visa documents prepared and checked before filing, including Schengen visas.",
  },
  {
    icon: "shield",
    title: "Travel insurance and forex",
    body: "Travel insurance, currency and forex cards arranged before departure.",
  },
  {
    icon: "users",
    title: "Group and corporate travel",
    body: "Group tours, business trips, incentive travel and offsites.",
  },
  {
    icon: "map-route",
    title: "B2B partners",
    body: "Itineraries, hotels and ground arrangements for travel agents and their customers.",
  },
];

const principles = [
  {
    title: "Two clear catalogues",
    body: "Premium Luxury tours across Europe and Easy & Affordable holidays across Asia and the Gulf, each planned by a team that knows the routes, the hotels and the best time of year to go.",
  },
  {
    title: "Visas and tickets handled",
    body: "Visa documents are checked before they are filed, and flights, hotels, transfers and attraction tickets are booked and confirmed before departure.",
  },
  {
    title: "Costs stated plainly",
    body: "Every quote names the hotels, lists what is included and states what is not.",
  },
  {
    title: "Support from start to finish",
    body: "The team that takes your enquiry plans the trip, guides your visa paperwork and stays reachable on WhatsApp while you are travelling.",
  },
];

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            breadcrumbJsonLd([
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
            ]),
          ),
        }}
      />
      <MediaHeader
        image="/images/other/about-trust.jpg"
        imageAlt="A globe and a stack of travel guides on a sunlit desk"
        objectPosition="55% 15%"
        eyebrow="About us"
        title="A Mumbai travel company since 2020"
        lede="From our office in Kurla West, Travel Magazine Tours & Travels arranges Premium Luxury tours across Europe and Easy & Affordable holidays across Asia and the Gulf, with the flights, visas and insurance that go with them."
        breadcrumb={[{ label: "Home", href: "/" }]}
        breadcrumbLabel="About"
      />

      {/* What we do */}
      <Section>
        <Container>
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
            <div className="lg:col-span-7">
              <Reveal>
                <p className="eyebrow">What we do</p>
                <h2 className="font-display mt-4 text-[length:var(--step-h2)]">
                  Founded in 2020 in Kurla West, Mumbai
                </h2>
                <p className="mt-5 text-lg text-ink-2">
                  {site.name} arranges holidays, air tickets, visas and travel insurance
                  for travellers from Mumbai and across India.
                </p>
              </Reveal>

              <Stagger as="ul" className="mt-10 grid gap-4 sm:grid-cols-2">
                {services.map((service) => (
                  <StaggerItem
                    as="li"
                    key={service.title}
                    className="flex gap-4 rounded-2xl border border-line bg-paper p-5"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-soft text-navy">
                      <Icon name={service.icon} size={20} />
                    </span>
                    <div>
                      <h3 className="font-bold text-ink">{service.title}</h3>
                      <p className="mt-1 text-[0.9375rem] leading-relaxed text-ink-2">{service.body}</p>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>

            <Reveal scale delay={0.15} className="lg:col-span-5">
              <ParallaxImage
                image="officeInterior"
                alt="The office in Kurla West, with glass partitions and meeting rooms"
                aspect="aspect-[4/5]"
                sizes="(max-width: 1024px) 100vw, 38vw"
              />
              <div className="mt-8 border-t border-line-2 pt-7">
                <h2 className="text-[0.625rem] font-medium uppercase tracking-[0.22em] text-ink-3">
                  Find us
                </h2>
                <address className="mt-4 space-y-3 not-italic text-ink-2">
                  <p className="flex items-start gap-3">
                    <Icon name="pin" size={17} className="mt-1 shrink-0 text-brass" />
                    <span>{settings.fullAddress}</span>
                  </p>
                  <p className="flex items-start gap-3">
                    <Icon name="clock" size={17} className="mt-1 shrink-0 text-brass" />
                    <span>{settings.hours}</span>
                  </p>
                </address>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Owner */}
      <Section tone="paper-2">
        <Container>
          <Reveal className="max-w-3xl">
            <p className="eyebrow">Owner</p>
            <h2 className="font-display mt-4 text-[length:var(--step-h2)]">
              {site.owner.name}
            </h2>
            <p className="mt-2 text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
              {site.owner.role}, {site.name}
            </p>
            <p className="mt-6 text-lg text-ink-2">
              {site.name} is owned and run by {site.owner.name} from the Kurla
              West office in Mumbai. If you would rather speak to the owner
              about a quote, a booking or anything on your trip, ask for him by
              name when you call or visit.
            </p>
            <p className="mt-6">
              <Link href="/contact" className="link-underline text-brass-deep">
                Contact the office
              </Link>
            </p>
          </Reveal>
        </Container>
      </Section>

      <StatsBand />

      {/* Principles */}
      <Section tone="paper-2">
        <Container>
          <SectionHeading
            eyebrow="How we work"
            title="What you can expect from us"
          />

          <Stagger as="ul" className="mt-16 grid gap-x-12 gap-y-14 md:grid-cols-2">
            {principles.map((principle, index) => (
              <StaggerItem as="li" key={principle.title}>
                <span
                  className="font-display text-2xl text-brass"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display mt-4 text-[length:var(--step-h3)] text-ink">
                  {principle.title}
                </h3>
                <p className="mt-4 max-w-prose text-ink-2">{principle.body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </Section>

      <Testimonials />

      <Section>
        <Container>
          <Reveal className="max-w-3xl">
            <p className="eyebrow">Destinations and services</p>
            <h2 className="font-display mt-4 text-[length:var(--step-h2)]">
              Holidays we plan from Mumbai
            </h2>
            <p className="mt-5 text-lg text-ink-2">
              Our fixed-departure packages leave from Mumbai. Choose a
              destination or service below, or contact our Kurla West office.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-10">
            <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {destinationLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-underline text-brass-deep">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </Section>

      <CTABand
        image="swissPeaksAboveCloud"
        eyebrow="Contact us"
        title="Visit our Kurla West office or call us"
        body="Tell us your destination, travel dates and budget, and we will send an itemised quote within one working day."
        source="about"
      />
    </>
  );
}

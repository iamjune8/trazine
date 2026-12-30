import Link from "next/link";
import { Container, Section, SectionHeading } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { OfficeMap } from "@/components/ui/OfficeMap";
import { getSiteSettings } from "@/lib/content/siteSettings";

/** Homepage "where we are": the office address and hours beside a map. */
export async function FindUs() {
  const settings = await getSiteSettings();

  return (
    <Section tone="paper-2" id="find-us">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Find us" title="Our office in Kurla West, Mumbai" />
            <Reveal delay={0.1}>
              <address className="mt-6 space-y-3 text-lg not-italic text-ink-2">
                <p className="flex items-start gap-3">
                  <Icon name="pin" size={19} className="mt-1 shrink-0 text-brass" />
                  <span>{settings.fullAddress}</span>
                </p>
                <p className="flex items-start gap-3">
                  <Icon name="clock" size={19} className="mt-1 shrink-0 text-brass" />
                  <span>{settings.hours}</span>
                </p>
              </address>
              <Link
                href="/contact"
                className="link-underline mt-6 inline-flex min-h-[44px] items-center font-bold text-brass-deep"
              >
                Contact the office
              </Link>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="lg:col-span-7">
            <OfficeMap
              src={settings.mapsEmbedUrl}
              className="aspect-[4/3] rounded-2xl sm:aspect-[16/9]"
            />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

import Image from "next/image";
import { Container } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { EnquireButton } from "@/components/enquiry/EnquireButton";
import { TrackedExternalButton } from "@/components/ui/TrackedExternalButton";
import { TrackedAnchor } from "@/components/analytics/TrackedAnchor";
import { Icon } from "@/components/ui/Icon";
import { photo, photoBlur, type PhotoKey } from "@/lib/images";
import { whatsappLink } from "@/data/site";
import { getSiteSettings } from "@/lib/content/siteSettings";

/**
 * Closing call to action. Repeated at the foot of every page — the reader who
 * has scrolled this far should never have to hunt for the way to start.
 *
 * A rounded navy banner on the white page. The photograph sits behind a
 * heavy navy scrim so the white type holds well past the 4.5:1 minimum
 * regardless of what is in frame.
 */
/** Descriptions for the photographs the band is used with across the site. */
const BAND_ALT: Readonly<Record<string, string>> = {
  aircraftWing: "An aircraft wing above the clouds at sunrise",
  swissPeaksAboveCloud: "Swiss Alpine peaks rising above a sea of cloud",
  planningFlatlay: "A desk laid out with maps and notes for planning a trip",
  londonBusDusk: "A London bus at dusk",
};

export async function CTABand({
  image = "aircraftWing",
  imageAlt,
  eyebrow = "Start here",
  title = "Tell us where you'd like to go.",
  body = "One conversation, and you will have an itinerary with the reasoning attached — hotels named, inclusions listed, exclusions stated plainly.",
  destination,
  source = "cta-band",
}: {
  image?: PhotoKey;
  /** Describes the background photograph. Defaults to a known description for
      the stock photos, or a generic one for anything else. */
  imageAlt?: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  destination?: string;
  source?: string;
}) {
  const settings = await getSiteSettings();

  return (
    <section className="bg-paper px-3 py-10 sm:px-5 sm:py-14 lg:px-8">
      <div className="relative isolate mx-auto max-w-[84rem] overflow-hidden rounded-3xl bg-navy">
      <Image
        src={photo(image, 2000)}
        alt={imageAlt ?? BAND_ALT[image] ?? "A travel photograph"}
        fill
        sizes="100vw"
        quality={70}
        placeholder="blur"
        blurDataURL={photoBlur(image)}
        className="object-cover opacity-50"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy/90 to-navy/40"
        aria-hidden="true"
      />

      <Container className="relative py-14 sm:py-16 lg:py-20">
        <Reveal className="max-w-2xl">
          <p className="eyebrow eyebrow-on-dark">{eyebrow}</p>
          <h2 className="font-display mt-4 text-[length:var(--step-h2)] text-paper">
            {title}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-paper/80">{body}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <EnquireButton
              size="lg"
              destination={destination}
              source={source}
              withArrow
            >
              Plan your journey
            </EnquireButton>
            <TrackedExternalButton
              href={whatsappLink(
                settings.whatsapp,
                destination
                  ? `Hello, I'd like to plan a trip to ${destination}.`
                  : "Hello, I'd like to plan an international trip.",
              )}
              event="whatsapp_click"
              data={{ source, destination }}
              conversionLabel={process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP}
              size="lg"
              variant="ghost"
              className="px-6 text-paper/80 hover:text-paper sm:px-6"
            >
              <span className="inline-flex items-center gap-2.5">
                <Icon name="whatsapp" size={17} />
                WhatsApp us
              </span>
            </TrackedExternalButton>
          </div>

          <p className="mt-6 text-sm text-paper/70">
            Or call{" "}
            <TrackedAnchor
              href={settings.phoneHref}
              event="call_click"
              data={{ source, destination }}
              className="link-underline text-brass-light transition-colors duration-200"
            >
              {settings.phone}
            </TrackedAnchor>{" "}
            &middot; {settings.hours}
          </p>
        </Reveal>
      </Container>
      </div>
    </section>
  );
}

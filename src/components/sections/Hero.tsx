import { HeroSlideshow } from "@/components/sections/HeroSlideshow";
import { HeroSearch } from "@/components/search/HeroSearch";
import { TrackedExternalButton } from "@/components/ui/TrackedExternalButton";
import { TrackedAnchor } from "@/components/analytics/TrackedAnchor";
import { Icon, type IconName } from "@/components/ui/Icon";
import { heroSlides } from "@/data/heroSlides";
import { whatsappLink } from "@/data/site";
import { getDestinations } from "@/lib/content/destinations";
import { getSiteSettings } from "@/lib/content/siteSettings";
import { getLiveRoutes } from "@/lib/content/flights";

/** Facts already stated elsewhere on the site (stats band, About, Contact). */
const PROMISES: readonly { icon: IconName; title: string; text: string }[] = [
  { icon: "headset", title: "One named consultant", text: "From first call to home" },
  { icon: "receipt", title: "Itemised quote", text: "Within one working day" },
  { icon: "stamp", title: "Visa filed for you", text: "Documents checked first" },
  { icon: "pin", title: "Kurla West, Mumbai", text: "Office visits welcome" },
];

/**
 * Homepage hero, rebuilt around a search bar: the photograph and a short
 * headline set the tone, and the tabbed card underneath gives every visitor
 * an obvious next step (packages, flights, visa, insurance and forex). Each
 * search ends in a short, pre-filled enquiry rather than a checkout.
 *
 * The slideshow stays a client island; everything else is server markup.
 */
export async function Hero() {
  const [destinations, settings, flightRoutes] = await Promise.all([
    getDestinations(),
    getSiteSettings(),
    getLiveRoutes(),
  ]);
  const destinationNames = destinations.map((destination) => destination.name);

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      <HeroSlideshow slides={heroSlides} />
      <div className="photo-scrim absolute inset-0" aria-hidden="true" />
      <div className="absolute inset-0 bg-ink/35" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-[84rem] px-4 pb-16 pt-28 sm:px-8 sm:pt-36 lg:px-12 lg:pb-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow eyebrow-on-dark animate-rise" style={{ animationDelay: "0.05s" }}>
            Mumbai travel house · International journeys since 2020
          </p>
          <h1
            className="font-display animate-rise mt-5 text-[clamp(2.1rem,5vw,3.75rem)] leading-[1.08] text-paper"
            style={{ animationDelay: "0.15s" }}
          >
            Tour packages, flights and visas from Mumbai,{" "}
            <em className="text-brass-light">planned by one consultant.</em>
          </h1>
        </div>

        <div className="animate-rise mt-8 sm:mt-12" style={{ animationDelay: "0.3s" }}>
          <HeroSearch destinations={destinationNames} flightRoutes={flightRoutes} />
        </div>

        <div
          className="animate-fade mt-14 grid gap-px overflow-hidden rounded-2xl border border-paper/15 bg-paper/10 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-[repeat(4,1fr)_auto]"
          style={{ animationDelay: "0.55s" }}
        >
          {PROMISES.map((promise) => (
            <div key={promise.title} className="flex items-center gap-3.5 bg-ink/40 px-5 py-4">
              <Icon name={promise.icon} size={22} className="shrink-0 text-brass-light" />
              <div>
                <p className="text-sm font-semibold text-paper">{promise.title}</p>
                <p className="text-sm text-paper/65">{promise.text}</p>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-center gap-2 bg-ink/40 px-4 py-3 sm:col-span-2 lg:col-span-1">
            <TrackedExternalButton
              href={whatsappLink(settings.whatsapp, "Hello, I'd like help planning an international trip.")}
              event="whatsapp_click"
              data={{ source: "hero-strip" }}
              conversionLabel={process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP}
              variant="on-dark"
              className="px-5"
            >
              <span className="inline-flex items-center gap-2">
                <Icon name="whatsapp" size={17} />
                WhatsApp
              </span>
            </TrackedExternalButton>
            <TrackedAnchor
              href={settings.phoneHref}
              event="call_click"
              data={{ source: "hero-strip" }}
              className="inline-flex min-h-[44px] items-center gap-2 px-3 text-sm font-medium text-paper/85 transition-colors hover:text-paper"
            >
              <Icon name="phone" size={16} />
              Call us
            </TrackedAnchor>
          </div>
        </div>
      </div>
    </section>
  );
}

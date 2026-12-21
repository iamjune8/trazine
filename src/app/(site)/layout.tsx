import type { Metadata, Viewport } from "next";
import { Playfair_Display, Nunito } from "next/font/google";
import Script from "next/script";
import "../globals.css";

import { GtmScript } from "@/components/analytics/GtmScript";
import { MetaPixelScript } from "@/components/analytics/MetaPixelScript";
import { ClarityScript } from "@/components/analytics/ClarityScript";
import { CLARITY_PROJECT_ID } from "@/lib/clarity";
import { MetaPixelPageview } from "@/components/analytics/MetaPixelPageview";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { EnquiryProvider } from "@/components/enquiry/EnquiryContext";
import { EnquiryModalGate } from "@/components/enquiry/EnquiryModalGate";
import { PublicMotionProvider } from "@/components/motion/PublicMotionProvider";
import { SiteSettingsProvider } from "@/components/site/SiteSettingsContext";
import { site } from "@/data/site";
import { getDestinations } from "@/lib/content/destinations";
import { getSiteSettings } from "@/lib/content/siteSettings";
import { jsonLdScript } from "@/lib/utils";

/**
 * Nunito carries the whole site, headings and text alike; Playfair Display
 * is kept only for the "Travel Magazine" wordmark. Both load through
 * next/font, so they are self-hosted with the build and swap without
 * shifting layout.
 */
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Travel Magazine Tours & Travels (Travzine): Europe & Asia Tour Packages",
    template: `%s | ${site.shortName}`,
  },
  description:
    "A Mumbai travel company arranging a Premium Luxury circuit across the whole of Europe and Easy & Affordable journeys to Dubai, Bali, Thailand, Vietnam, Malaysia, Singapore, the Maldives, Sri Lanka, Nepal and Kenya. Itinerary design, visa assistance, flight ticketing and support throughout.",
  keywords: [
    "travel agency India",
    "Europe tour packages from India",
    "Switzerland Paris tour packages",
    "Scandinavia tour packages India",
    "Eastern Europe tour packages",
    "Dubai tour packages from India",
    "Bali tour packages from India",
    "Vietnam tour packages from India",
    "Malaysia tour packages from India",
    "Singapore tour packages from India",
    "Maldives packages from India",
    "Sri Lanka tour packages from India",
    "Nepal tour packages from India",
    "Schengen visa assistance India",
    "international tour operator India",
  ],
  authors: [{ name: site.legalName }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    url: site.url,
    title: `${site.name} — ${site.slogan}`,
    description: site.positioning,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.slogan}`,
    description: site.positioning,
  },
  robots: { index: true, follow: true },
  // Meta Business Manager domain verification for travzine.in (Travel
  // Magazine Mumbai business portfolio) — proves site ownership so the
  // domain can be attributed to the TRAVELMAGAZINE Website Pixel/Dataset.
  verification: {
    other: {
      "facebook-domain-verification": "nvu4hn38490fa8iive4mmgg61p8dfw",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#111214",
  // Never disable zoom — pinch-to-zoom is an accessibility requirement.
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

/**
 * Reads from env so analytics stays fully inert — no script tag, no network
 * request — until a container ID is actually set. GTM is the sole GA4
 * initializer: its GA4 Configuration tag owns G-P3BJPKEXYZ, so there is no
 * separate direct gtag.js/<GoogleAnalytics> component here to double-init
 * the same property.
 */
const gtmContainerId = process.env.NEXT_PUBLIC_GTM_CONTAINER_ID;
/**
 * Meta (Facebook) Pixel — a second, independent tracking pipe from GTM/GA4/
 * Google Ads above. Same "inert until configured" pattern: unset, nothing
 * loads, nothing fires. See src/lib/meta-pixel.ts for why this is kept
 * fully separate from the dataLayer/GTM pipe rather than routed through it.
 */
const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [destinations, settings] = await Promise.all([getDestinations(), getSiteSettings()]);

  /** Local-business structured data, so the Mumbai office surfaces in search. */
  const organisationJsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: site.name,
    alternateName: "Travzine",
    legalName: site.legalName,
    url: site.url,
    logo: `${site.url}/icon.svg`,
    image: `${site.url}/og/travzine-home-v2-1200x627.jpg`,
    hasMap: `https://www.google.com/maps?q=${encodeURIComponent(`${settings.address.line1}, ${settings.address.city}`)}`,
    telephone: settings.phone,
    email: settings.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: settings.phone,
      email: settings.email,
      areaServed: "IN",
    },
    slogan: site.slogan,
    description: site.positioning,
    // Only the LinkedIn page is listed: the Instagram and Facebook URLs in
    // site.social are still placeholders, and sameAs must point at real profiles.
    sameAs: [site.social.linkedin],
    address: {
      "@type": "PostalAddress",
      streetAddress: `${settings.address.line1}, ${settings.address.line2}`,
      addressLocality: settings.address.city,
      addressRegion: settings.address.state,
      postalCode: settings.address.postalCode,
      addressCountry: "IN",
    },
    areaServed: destinations.flatMap((d) => d.places.map((p) => p.name)),
    // Deliberately not derived from `settings.hours` — that field is a
    // free-text display string (e.g. "Monday – Saturday, 10:00 – 19:00
    // IST"), and reliably converting arbitrary text to schema.org's
    // "Mo-Sa 10:00-19:00" format isn't something to guess at silently.
    openingHours: "Mo-Sa 10:00-19:00",
  };

  /**
   * Deliberately no `potentialAction`/SearchAction sitelinks-searchbox
   * entry — that requires a real, working on-site search endpoint, and this
   * site doesn't have one. Adding it anyway would be exactly the kind of
   * schema that describes a capability the site doesn't actually have.
   */
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
  };

  return (
    <html
      lang="en-IN"
      className={`${nunito.variable} ${playfair.variable} site-theme`}
      // The js-gate script below adds a class to <html> before hydration.
      suppressHydrationWarning
      // globals.css sets `scroll-behavior: smooth` on <html> for in-page
      // anchor links. Since Next.js 16, the router no longer temporarily
      // neutralises that during route transitions unless opted in here —
      // without it, navigating via <Link> leaves the new page at the old
      // scroll position instead of resetting to the top.
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-dvh flex-col">
        {/* Must be inside <body> — <html> can only contain <head> and
            <body>, and unlike afterInteractive (which Next.js portals into
            place regardless of where it's rendered), beforeInteractive is
            rendered in the JSX tree as-is; placing it as a sibling of
            <body> produced an invalid <script> child of <html> and a real
            hydration error. */}
        {gtmContainerId && <GtmScript gtmId={gtmContainerId} />}
        {gtmContainerId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmContainerId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        {metaPixelId && <MetaPixelScript pixelId={metaPixelId} />}
        {metaPixelId && <MetaPixelPageview />}
        {CLARITY_PROJECT_ID && <ClarityScript projectId={CLARITY_PROJECT_ID} />}
        {/* Marks the document as scripted BEFORE the body paints. Every
            scroll-reveal's hidden state is scoped to `.js`, so if this never
            runs — scripting disabled, bundle blocked — the page renders fully
            visible instead of blank. `beforeInteractive` puts it in the
            initial HTML, so there is no flash of hidden content.
            The class it adds is why <html> suppresses hydration warnings. */}
        <Script id="js-gate" strategy="beforeInteractive">
          {`document.documentElement.classList.add('js')`}
        </Script>

        <script
          type="application/ld+json"
          // areaServed pulls place names out of the admin-edited destinations
          // table, so this isn't purely static — jsonLdScript escapes it.
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organisationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
        />
        {/* Excludes drag and layout-projection — a ~130KB chunk of
            framer-motion's engine this site's public pages never use.
            Every motion.* component under this tree must be `m.*` instead
            (only two admin-only components use layoutId, and admin has its
            own separate root layout outside this tree). Loaded async from
            its own module (see PublicMotionProvider) so it's a genuinely
            separate chunk, not deduped into the same one as admin's domMax. */}
        <PublicMotionProvider>
          <SiteSettingsProvider settings={settings}>
            <EnquiryProvider>
              <Header />
              <main id="main" className="flex-1">
                {children}
              </main>
              <Footer />
              <EnquiryModalGate />
            </EnquiryProvider>
          </SiteSettingsProvider>
        </PublicMotionProvider>
      </body>
    </html>
  );
}

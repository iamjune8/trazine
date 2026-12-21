/**
 * Single source of truth for brand and navigation.
 *
 * Phone, email, address and hours used to live here too, but are now
 * editable from the admin panel (Settings) and stored in the
 * `site_settings` table — see `@/lib/content/siteSettings` for the loader
 * and `@/components/site/SiteSettingsContext` for how client components
 * read them. `legalName` and `social` are still placeholders — replace
 * them here (one file) before go-live.
 */

export const site = {
  name: "Travel Magazine Tours & Travels",
  /** Short form for page-title suffixes, so titles stay inside search-result limits. */
  shortName: "Travel Magazine Tours",
  legalName: "Travel Magazine Tours & Travels",
  slogan: "Capture World, Page by Page",
  positioning:
    "A Mumbai travel company arranging Premium Luxury circuits across Europe and Easy & Affordable journeys across Asia and the Gulf.",

  url: "https://travzine.in",

  owner: { name: "Juned Shaikh", role: "Owner" },

  social: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    linkedin: "https://www.linkedin.com/company/travzine",
  },
} as const;

export const navLinks = [
  { label: "Destinations", href: "/destinations" },
  { label: "Packages", href: "/packages" },
  { label: "Flights", href: "/flights" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

/** `whatsapp` is the digits-only number from `SiteSettings.whatsapp`. */
export function whatsappLink(whatsapp: string, message: string): string {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

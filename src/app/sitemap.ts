import type { MetadataRoute } from "next";
import { getDestinations } from "@/lib/content/destinations";
import { getActivePackages } from "@/lib/content/packages";
import { getDestinationSeo } from "@/data/destinationSeo";
import { guides } from "@/data/guides";
import { site } from "@/data/site";

/** The newest valid date in the list, or undefined when none is known. */
function latest(dates: (string | undefined)[]): Date | undefined {
  const times = dates
    .map((date) => (date ? new Date(date).getTime() : Number.NaN))
    .filter((time) => !Number.isNaN(time));
  return times.length ? new Date(Math.max(...times)) : undefined;
}

/**
 * Last change to the text or links of pages whose content lives in code,
 * taken from git history (layout-only and meta-tag-only commits do not
 * count). Update a page's date in the same change that edits its content.
 */
const codePageUpdated = {
  "/flights": "2026-12-15", // flight fares with passenger details and tickets
  "/services": "2026-12-22", // company-voice copy; service card edited in admin
  "/b2b-partners": "2026-12-22", // company-voice copy
  "/about": "2026-12-22", // "What we do" rewrite
  "/contact": "2026-12-23", // link to the travel-agent questions guide
  "/privacy": "2026-11-09", // Microsoft Clarity added to the policy
  "/terms": "2026-11-09", // brand name updated
} as const;

function codePageDate(path: keyof typeof codePageUpdated): Date | undefined {
  return latest([`${codePageUpdated[path]}T00:00:00Z`]);
}

/**
 * Destination pages mix admin-edited fields (database) with copy written in
 * code (destinationSeo), so a page is dated by whichever changed last.
 */
function destinationDate(slug: string, databaseUpdatedAt: string | undefined): Date | undefined {
  const copyUpdated = getDestinationSeo(slug)?.updated;
  return latest([databaseUpdatedAt, copyUpdated ? `${copyUpdated}T00:00:00Z` : undefined]);
}

/**
 * `lastModified` is only ever a real edit date. Where a page has no known
 * edit date it is left out rather than stamped with "now": a sitemap that
 * claims every page changed on every fetch teaches search engines to ignore
 * the field.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, packages] = await Promise.all([
    getDestinations(),
    getActivePackages(),
  ]);

  const destinationDates = destinations.map((d) => d.updatedAt);
  const packageDates = packages.map((p) => p.updatedAt);
  const guideDates = guides.map((g) => `${g.updated}T00:00:00Z`);

  const staticRoutes: { path: string; priority: number; lastModified?: Date }[] = [
    {
      path: "",
      priority: 1,
      lastModified: latest([...destinationDates, ...packageDates]),
    },
    { path: "/destinations", priority: 0.9, lastModified: latest(destinationDates) },
    { path: "/packages", priority: 0.9, lastModified: latest(packageDates) },
    { path: "/flights", priority: 0.8, lastModified: codePageDate("/flights") },
    { path: "/services", priority: 0.8, lastModified: codePageDate("/services") },
    { path: "/guides", priority: 0.7, lastModified: latest(guideDates) },
    { path: "/b2b-partners", priority: 0.6, lastModified: codePageDate("/b2b-partners") },
    { path: "/about", priority: 0.6, lastModified: codePageDate("/about") },
    { path: "/contact", priority: 0.7, lastModified: codePageDate("/contact") },
    { path: "/privacy", priority: 0.3, lastModified: codePageDate("/privacy") },
    { path: "/terms", priority: 0.3, lastModified: codePageDate("/terms") },
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${site.url}${route.path}`,
      lastModified: route.lastModified,
      changeFrequency: "monthly" as const,
      priority: route.priority,
    })),
    ...destinations.map((destination) => ({
      url: `${site.url}/destinations/${destination.slug}`,
      lastModified: destinationDate(destination.slug, destination.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    ...guides.map((guide) => ({
      url: `${site.url}/guides/${guide.slug}`,
      lastModified: latest([`${guide.updated}T00:00:00Z`]),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...packages.map((pkg) => ({
      url: `${site.url}/packages/${pkg.slug}`,
      lastModified: latest([pkg.updatedAt]),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}

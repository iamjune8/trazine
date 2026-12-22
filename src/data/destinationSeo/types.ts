import type { Faq } from "@/data/faqs";

/** One labelled point inside a section: a fact, an option or a cost driver. */
export type SeoItem = { readonly label: string; readonly text: string };

/** An internal link to the page that answers the reader's next question. */
export type SeoLink = { readonly href: string; readonly label: string };

/** A titled content block rendered between the editorial copy and the gallery. */
export type SeoSection = {
  readonly eyebrow: string;
  readonly title: string;
  readonly lede: string;
  readonly items: readonly SeoItem[];
  readonly closing: string;
  readonly links: readonly SeoLink[];
  /** Label for the enquiry button. Falls back to a generic one. */
  readonly cta?: string;
};

/**
 * Search-intent layer for a destination page.
 *
 * Destination copy itself lives in the database (edited from the admin panel),
 * so the wording that targets what people type into Google is kept in code,
 * where it is versioned and reviewed. A destination without an entry renders
 * exactly as it did before.
 *
 * Every fact written here must already be stated on the live page or on the
 * matching package page. No prices are given: the site deliberately lists
 * none on destination pages, and inventing them would mislead.
 */
export type DestinationSeo = {
  /**
   * `<title>` without the site suffix, which the layout appends. Use
   * `{ absolute }` for a full title, written with its own short brand ending,
   * when the default suffix would push it past ~60 characters.
   */
  readonly title: string | { readonly absolute: string };
  readonly description: string;
  /**
   * Last significant change to the copy visitors see from this file (new or
   * rewritten text, FAQs, sections or links), as YYYY-MM-DD from git history.
   * Title and description edits and two- or three-word wording swaps do not
   * count. The sitemap dates the page by the later of this and the
   * destination's database edit date, so update it in the same change.
   */
  readonly updated: string;
  /** Visible H1. Optional: omitted, the page keeps the plain place name. */
  readonly h1?: string;
  /** One plain-language paragraph near the top saying what is on offer. */
  readonly answerLead: string;
  /** How the trip is put together, and the matching package where one exists. */
  readonly plan?: SeoSection;
  /** What moves the price. States no figures. */
  readonly cost: SeoSection;
  /**
   * Further blocks for the next things people search for, such as trip types
   * or regions. Rendered after the cost block, in order.
   */
  readonly extraSections?: readonly SeoSection[];
  readonly extraFaqs: readonly Faq[];
};

import type { DestinationSeo } from "./types";

/**
 * Search Console, 5 Nov to 19 Dec 2026 (impressions, average position):
 *   "malaysia trip package"              10, 40.1
 *   "best malaysia tour packages"         4, 30.0
 *   "malaysia tour packages from india"   3, 37.0
 * The page had 47 impressions at position 42.1.
 *
 * Facts come from the Malaysia destination page. No prices are stated.
 */
export const malaysia: DestinationSeo = {
  title: "Malaysia Tour Packages from India",
  description:
    "Malaysia tour packages from India: a direct flight from Mumbai to Kuala Lumpur, 6 to 9 nights with Penang, Cameron Highlands or Langkawi, or add Singapore.",
  updated: "2026-12-22", // copy first published
  h1: "Malaysia tour packages from India",
  answerLead:
    "Looking for a Malaysia tour package from India? Kuala Lumpur is a direct flight of about five and a half to six hours from Mumbai. Most of our Malaysia trips run six to nine nights, with Kuala Lumpur as the anchor and Penang, the Cameron Highlands or Langkawi added, and we file the visa for Indian passport holders.",
  plan: {
    eyebrow: "Malaysia from India",
    title: "Kuala Lumpur, then the hills, the islands or Singapore",
    lede: "Malaysia folds city, hill country and coast into one easy week.",
    items: [
      {
        label: "Kuala Lumpur",
        text: "Two or three nights for the Petronas Twin Towers after dark and a compact, walkable city centre.",
      },
      {
        label: "Penang",
        text: "George Town's street art and some of the region's best hawker food.",
      },
      {
        label: "Cameron Highlands",
        text: "Tea plantations and cool hill air, a change of pace from the coast.",
      },
      {
        label: "Langkawi",
        text: "A beach finish for travellers who want one.",
      },
      {
        label: "With Singapore",
        text: "A short flight or a cross-border coach joins the two, for a trip of ten to twelve nights.",
      },
    ],
    closing:
      "Tell us your dates and who is travelling, and our team replies within one working day with an itemised Malaysia proposal.",
    links: [{ href: "/destinations/singapore", label: "Singapore tour packages" }],
    cta: "Plan a Malaysia trip",
  },
  cost: {
    eyebrow: "Malaysia tour package cost",
    title: "What moves the price of a Malaysia trip",
    lede: "These are the choices that change the number most.",
    items: [
      {
        label: "How many stops",
        text: "Kuala Lumpur with one hill or island add-on costs less than a trip that covers three regions.",
      },
      {
        label: "Adding Singapore",
        text: "Pairing Malaysia with Singapore adds nights and a crossing, but spreads the flight cost over a longer holiday.",
      },
      {
        label: "When you travel",
        text: "May to September is the driest window on the west coast and in the Cameron Highlands.",
      },
      {
        label: "Hotels",
        text: "City, hill-station and beach hotels are each priced differently, and we name every hotel in the proposal.",
      },
      {
        label: "Who is travelling",
        text: "Family rooms, children's fares and group size change the per-person figure.",
      },
    ],
    closing:
      "We do not publish a single Malaysia price. Tell us your dates and who is travelling, and the itemised proposal comes back within one working day.",
    links: [],
    cta: "Get a Malaysia proposal",
  },
  extraFaqs: [
    {
      question: "How many days are enough for Malaysia from India?",
      answer:
        "Six to nine nights covers Kuala Lumpur and one or two of Penang, the Cameron Highlands and Langkawi. Paired with Singapore, plan ten to twelve nights.",
    },
    {
      question: "How long is the flight from Mumbai to Kuala Lumpur?",
      answer: "About 5.5 to 6 hours, direct.",
    },
    {
      question: "Do Indians need a visa for Malaysia?",
      answer:
        "Malaysia's e-Visa or visa on arrival is straightforward for Indian passport holders, and we file it as part of your booking.",
    },
    {
      question: "Is Malaysia good for a family trip?",
      answer:
        "Yes. It is one of our value-conscious family trips: an easy direct flight, English widely spoken, and city, hills and beach within one week.",
    },
  ],
};

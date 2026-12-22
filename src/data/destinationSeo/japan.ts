import type { DestinationSeo } from "./types";

/**
 * Search Console, 5 Nov to 19 Dec 2026 (impressions, average position):
 *   "japan tours"                 38, 61.1
 *   "japan tour packages"         28, 34.1
 *   "japan travel packages"       13, 50.5
 *   "japan group tour packages"    7,  3.4
 *   "japan trip cost from india"   4, 13.5
 * The page had 129 impressions at position 39.9.
 *
 * Facts come from the Japan destination page and the Japan package page
 * (/packages/japan). No prices are stated.
 */
export const japan: DestinationSeo = {
  title: "Japan Tour Packages from India",
  description:
    "Japan tour packages from India: a 7-night group tour through Osaka, Hakone and Tokyo with the bullet train and Indian veg meals, or a private trip.",
  updated: "2026-12-22", // copy first published
  h1: "Japan tour packages from India",
  answerLead:
    "Looking for a Japan tour package from India? Tokyo is about six to seven hours from Mumbai. Join our 7-night group tour through Osaka, Hakone and Tokyo, with the bullet train, an English-speaking guide and Indian vegetarian meal options, or let our team plan a private trip around your dates.",
  plan: {
    eyebrow: "Japan from India",
    title: "A Japan group tour, or a private trip built for you",
    lede: "Most first trips cover Tokyo, Kyoto and Osaka. The difference is whether you travel on a set departure or on your own dates.",
    items: [
      {
        label: "The group tour",
        text: "Seven nights on a fixed departure: three in Osaka, one in Hakone near Mount Fuji and three in Tokyo, with Kyoto, Osaka and Nara day tours and the bullet train from Osaka to Hakone.",
      },
      {
        label: "Meals and guiding",
        text: "The group tour includes breakfast, most lunches and dinners with Indian vegetarian options, and an English-speaking guide.",
      },
      {
        label: "A private trip",
        text: "Tokyo, Kyoto and Osaka on your own dates and at your own pace. Ten days feels fast once you are there.",
      },
      {
        label: "Flying from Mumbai",
        text: "About 6 to 7 hours to Tokyo. The group tour is a land package, so flights are quoted separately.",
      },
      {
        label: "Visa",
        text: "Japan visa requirements vary by traveller. The visa is not included in the group tour, and we guide you on the current requirements.",
      },
    ],
    closing:
      "Tell us your dates and who is travelling, and our team replies within one working day with the group tour dates or a private itinerary.",
    links: [
      { href: "/packages/japan", label: "Japan 7-night group tour" },
      { href: "/guides/fixed-departure-or-private-tour", label: "Group tour or private trip?" },
    ],
    cta: "Plan a Japan trip",
  },
  cost: {
    eyebrow: "Japan trip cost from India",
    title: "What moves the price of a Japan trip",
    lede: "A Japan trip is priced by a few decisions more than by the country itself. These change the number most.",
    items: [
      {
        label: "When you travel",
        text: "Cherry blossom season from March to May and the autumn colours from September to November are the most popular windows, and the most expensive.",
      },
      {
        label: "Group or private",
        text: "A set departure shares guiding and transport across the group. A private trip is built around your dates and pace.",
      },
      {
        label: "Hotel category",
        text: "The group tour uses 3 and 4 star hotels in central locations. A private trip can go up or down from there.",
      },
      {
        label: "Flights",
        text: "International flights are not part of the land package and are quoted separately from Mumbai.",
      },
      {
        label: "Costs paid locally",
        text: "Hotel city taxes and luggage forwarding between cities are paid in Japan. The package page lists them.",
      },
    ],
    closing:
      "We do not publish a single Japan price. Tell us your dates and who is travelling, and the itemised proposal comes back within one working day.",
    links: [],
    cta: "Get a Japan proposal",
  },
  extraFaqs: [
    {
      question: "Do you have Japan group tour packages from India?",
      answer:
        "Yes. Our Japan group tour is a 7-night fixed departure through Osaka, Hakone and Tokyo, with day tours of Kyoto, Osaka and Nara, a Mount Fuji day, the bullet train and an English-speaking guide. The package page shows the departure dates and seats left.",
    },
    {
      question: "Is vegetarian food available on your Japan tour?",
      answer:
        "Yes. The group tour includes lunches and dinners at restaurants with Indian vegetarian options.",
    },
    {
      question: "What is the best time to visit Japan from India?",
      answer:
        "March to May for cherry blossom season and September to November for the autumn colours. Both are the most popular windows, so book early. June to August is the rainy season and humid summer.",
    },
    {
      question: "How much does a Japan trip cost from India?",
      answer:
        "It depends on the season, group or private travel, hotel category and flights, so we do not publish one price. Every proposal is itemised, and the group tour page lists what is included and what is not.",
    },
  ],
};

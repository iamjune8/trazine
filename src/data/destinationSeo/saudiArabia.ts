import type { DestinationSeo } from "./types";

/**
 * Search Console, last 3 months to Dec 2026 (impressions, average position):
 *   "saudi arabia tour packages from mumbai" 114, 35.1
 *   "saudi arabia tour packages"              11, 29.4
 *   "create a high-end saudi arabia itinerary for travellers from india" 5, 7.4
 *
 * There is no Saudi Arabia package page. Facts come from the Saudi Arabia
 * destination page. No prices are stated.
 */
export const saudiArabia: DestinationSeo = {
  // Matches the top search exactly; the default suffix would make it 62 characters.
  title: { absolute: "Saudi Arabia Tour Packages from Mumbai | Travel Magazine" },
  description:
    "Saudi Arabia tour packages from Mumbai: AlUla and Hegra, Riyadh, Jeddah and the Aseer highlands, 3 to 3.5 hours away, with the e-visa arranged.",
  updated: "2026-12-15", // copy first published
  h1: "Saudi Arabia tour packages from Mumbai",
  answerLead:
    "Looking for a Saudi Arabia tour package from Mumbai? Riyadh and Jeddah are three to three and a half hours away, and Indian passport holders can apply for a Saudi e-visa. We plan leisure trips built around AlUla and the Nabataean tombs of Hegra, Riyadh and Diriyah, Jeddah's old town and the green Aseer highlands.",
  plan: {
    eyebrow: "Saudi Arabia from Mumbai",
    title: "How a Saudi Arabia trip is put together",
    lede: "Saudi Arabia only opened to leisure travellers in 2019, so most first trips pair AlUla with one city.",
    items: [
      {
        label: "AlUla and Hegra",
        text: "Arabia's first UNESCO World Heritage Site: more than 100 Nabataean tombs carved into standalone sandstone, with oases and desert resorts around them.",
      },
      {
        label: "Riyadh",
        text: "The capital, with Diriyah's mudbrick At-Turaif district and the Edge of the World cliffs about two hours out.",
      },
      {
        label: "Jeddah or the Aseer highlands",
        text: "Jeddah for the Red Sea and Al-Balad's coral-stone old town, or Abha for cooler green mountains and cliffside villages.",
      },
      {
        label: "Flying from Mumbai",
        text: "About 3 to 3.5 hours to Riyadh or Jeddah.",
      },
      {
        label: "Visa",
        text: "Indian passport holders can apply for a Saudi e-visa, typically processed within a few days. We confirm current requirements before you book.",
      },
    ],
    closing:
      "Tell us your dates and who is travelling, and our team replies within one working day with an itemised Saudi Arabia proposal.",
    links: [
      { href: "/destinations/dubai", label: "Dubai tour packages" },
      { href: "/services", label: "Visa, flights and on-ground arrangements" },
    ],
    cta: "Plan Saudi Arabia from Mumbai",
  },
  cost: {
    eyebrow: "Saudi Arabia tour package cost",
    title: "What moves the price of a Saudi Arabia trip",
    lede: "Distances inside Saudi Arabia are long, so the route you choose shapes the cost as much as the hotels do.",
    items: [
      {
        label: "The route",
        text: "AlUla, Riyadh, Jeddah and Abha are far apart, and each extra region usually adds an internal flight.",
      },
      {
        label: "Where you stay in AlUla",
        text: "The desert resorts around AlUla range widely, and the resort is often the largest single line in the quote.",
      },
      {
        label: "When you travel",
        text: "The cooler months are the most popular for AlUla and the desert, and summer suits the Aseer highlands better.",
      },
      {
        label: "Guided sites",
        text: "Hegra and several other heritage sites are visited on booked tours, which we list in the proposal.",
      },
      {
        label: "Who is travelling",
        text: "Family rooms, group size and a private driver change the per-person figure.",
      },
    ],
    closing:
      "We do not publish a single Saudi Arabia price. Tell us your dates and who is travelling, and the itemised proposal comes back within one working day.",
    links: [],
    cta: "Get a Saudi Arabia proposal",
  },
  extraFaqs: [
    {
      question: "Can Indians visit Saudi Arabia as tourists?",
      answer:
        "Yes. Indian passport holders can apply for a Saudi e-visa, typically processed within a few days. Requirements change, so we confirm them before you book.",
    },
    {
      question: "How long is the flight from Mumbai to Saudi Arabia?",
      answer: "About 3 to 3.5 hours to Riyadh or Jeddah.",
    },
    {
      question: "What are the best places to visit in Saudi Arabia?",
      answer:
        "AlUla and the tombs of Hegra, Riyadh and Diriyah, the Edge of the World, Jeddah's Al-Balad old town, the Aseer highlands around Abha, and the Hisma desert in Tabuk.",
    },
    {
      question: "What affects the cost of a Saudi Arabia tour package from Mumbai?",
      answer:
        "The regions you include, where you stay in AlUla, the season, the guided sites and who is travelling. Every proposal is itemised so you can see what is included.",
    },
  ],
};

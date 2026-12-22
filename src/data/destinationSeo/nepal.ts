import type { DestinationSeo } from "./types";

/**
 * Search Console, 5 Nov to 19 Dec 2026 (impressions, average position):
 *   "visit to nepal from india"   10, 78.2
 *   "travel to nepal from india"   8, 81.6
 *   "nepal tourism for indian"     6, 67.3
 *   "nepal trip cost from india"   5, 85.6
 * The page had 77 impressions at position 69.5.
 *
 * Facts come from the Nepal destination page. No prices are stated.
 */
export const nepal: DestinationSeo = {
  title: "Nepal Tour Packages from India",
  description:
    "Nepal tour packages from India: a 3-hour direct flight from Mumbai to Kathmandu, 5 to 8 nights in Kathmandu and Pokhara, a mountain flight or a short trek.",
  updated: "2026-12-22", // copy first published
  h1: "Nepal tour packages from India",
  answerLead:
    "Looking for a Nepal tour package from India? Kathmandu is a direct flight of about two and a half to three hours from Mumbai, and entry for Indian passport holders is, in practice, visa-free. Most of our Nepal trips run five to eight nights across Kathmandu and Pokhara, with a mountain flight or a short guided trek.",
  plan: {
    eyebrow: "Nepal from India",
    title: "How a Nepal trip is put together",
    lede: "Nepal gives a real taste of the Himalayas in five or six days, without a multi-week trek.",
    items: [
      {
        label: "Kathmandu",
        text: "Durbar Square and the temple complexes, best on a guided day or two through the old city.",
      },
      {
        label: "Pokhara",
        text: "Boats on Phewa Lake at dawn below the Annapurna range, where the pace slows.",
      },
      {
        label: "The mountain flight",
        text: "A scenic flight from Kathmandu that passes within sight of Everest.",
      },
      {
        label: "A short trek",
        text: "A guided trek of a few days adds a taste of the trails without the full multi-week route.",
      },
      {
        label: "Entry for Indians",
        text: "Entry for Indian passport holders is, in practice, visa-free, and Indian rupees are widely accepted.",
      },
    ],
    closing:
      "Tell us your dates and who is travelling, and our team replies within one working day with an itemised Nepal proposal.",
    links: [],
    cta: "Plan a Nepal trip",
  },
  cost: {
    eyebrow: "Nepal trip cost from India",
    title: "What moves the price of a Nepal trip",
    lede: "Nepal is one of the simplest international trips to arrange. These are the choices that change the cost.",
    items: [
      {
        label: "When you travel",
        text: "March to May and September to November have the clearest mountain views and the most demand.",
      },
      {
        label: "Number of nights",
        text: "Five to eight nights covers Kathmandu and Pokhara, with a trek or mountain flight added.",
      },
      {
        label: "Add-ons",
        text: "The mountain flight and a guided trek are priced separately, and we list which are included.",
      },
      {
        label: "Hotels",
        text: "Hotel category in Kathmandu and on Pokhara's lakeside changes the price, and we name every hotel in the proposal.",
      },
      {
        label: "Who is travelling",
        text: "Family rooms, a private vehicle and group size change the per-person figure.",
      },
    ],
    closing:
      "We do not publish a single Nepal price. Tell us your dates and who is travelling, and the itemised proposal comes back within one working day.",
    links: [],
    cta: "Get a Nepal proposal",
  },
  extraFaqs: [
    {
      question: "Do Indians need a visa to visit Nepal?",
      answer:
        "In practice, no. Entry for Indian passport holders is visa-free, which makes Nepal one of the simplest international trips to arrange at short notice. We confirm which documents to carry when you book.",
    },
    {
      question: "How long is the flight from Mumbai to Kathmandu?",
      answer: "About 2.5 to 3 hours, direct.",
    },
    {
      question: "How many days are enough for a Nepal trip from India?",
      answer:
        "Five to eight nights, with Kathmandu and Pokhara as the two bases and a mountain flight or short trek added.",
    },
    {
      question: "What is the best time to visit Nepal from India?",
      answer:
        "March to May and September to November, either side of the monsoon, for the clearest mountain views. December to February is cold but clear in the valleys. We steer travellers away from June to August, when cloud hides the peaks most days.",
    },
  ],
};

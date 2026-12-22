import type { DestinationSeo } from "./types";

/**
 * Search Console, last 3 months to Dec 2026 (impressions, average position):
 *   "kazakhstan tour packages from mumbai" 90, 64.3
 *   "kazakhstan tour packages price"       16, 53.1
 *   "kazakhstan package"                   13, 42.1
 *   "kazakhstan tour packages"             11, 28.4
 *
 * There is no Kazakhstan package page. Facts come from the Kazakhstan
 * destination page, including its own caveat that visa-free terms should be
 * confirmed before booking. No prices are stated.
 */
export const kazakhstan: DestinationSeo = {
  title: "Kazakhstan Tour Packages from Mumbai",
  description:
    "Kazakhstan tour packages from Mumbai: Almaty, Charyn Canyon, the alpine lakes and Astana, about 4.5 to 5 hours away, with visa-free entry for Indians.",
  updated: "2026-12-15", // copy first published
  h1: "Kazakhstan tour packages from Mumbai",
  answerLead:
    "Looking for a Kazakhstan tour package from Mumbai? Almaty is about four and a half to five hours away, and Indian passport holders can enter visa-free for short tourist stays. We plan Kazakhstan trips around Almaty and the Tian Shan mountains, Charyn Canyon and the alpine lakes, with Astana added for travellers who want the capital as well.",
  plan: {
    eyebrow: "Kazakhstan from Mumbai",
    title: "Almaty on its own, or Almaty and Astana",
    lede: "Kazakhstan is the world's ninth-largest country, so a first trip is built around one or two bases rather than a long road circuit.",
    items: [
      {
        label: "Almaty and the mountains",
        text: "The Tian Shan rises directly behind the city. Big Almaty Lake, the Kolsai Lakes and the Shymbulak cable car are all day trips.",
      },
      {
        label: "Charyn Canyon",
        text: "Red sandstone corridors half a day from Almaty, best walked early in the morning before the heat builds.",
      },
      {
        label: "Adding Astana",
        text: "The capital, with Bayterek Tower and the Palace of Peace, reads as a different country from Almaty, and that contrast is part of the trip.",
      },
      {
        label: "Flying from Mumbai",
        text: "About 4.5 to 5 hours.",
      },
      {
        label: "Visa",
        text: "Visa-free for Indian passport holders on short tourist stays. We confirm the current terms before you book.",
      },
    ],
    closing:
      "Tell us your dates and who is travelling, and our team replies within one working day with an itemised Kazakhstan proposal.",
    links: [
      { href: "/services", label: "Flights, hotels and on-ground arrangements" },
      { href: "/packages", label: "See all tour packages" },
    ],
    cta: "Plan Kazakhstan from Mumbai",
  },
  cost: {
    eyebrow: "Kazakhstan tour package cost",
    title: "What moves the price of a Kazakhstan trip",
    lede: "Kazakhstan is still one of the less-crowded places to travel from India, and a few decisions shape the cost.",
    items: [
      {
        label: "One base or two",
        text: "Adding Astana means an internal flight and a second hotel, and it also adds a very different side of the country.",
      },
      {
        label: "When you travel",
        text: "Summer suits the lakes and canyon, winter suits skiing at Shymbulak, and holiday weeks from India fill flights fastest.",
      },
      {
        label: "Day trips",
        text: "Charyn Canyon, the Kolsai Lakes and Big Almaty Lake each need a driver and a full or half day, so the number you choose changes the quote.",
      },
      {
        label: "Hotel category",
        text: "Almaty has everything from simple city hotels to premium properties near the mountains.",
      },
      {
        label: "Who is travelling",
        text: "Family rooms, group size and a private vehicle change the per-person figure.",
      },
    ],
    closing:
      "We do not publish a single Kazakhstan price. Tell us your dates and who is travelling, and the itemised proposal comes back within one working day.",
    links: [],
    cta: "Get a Kazakhstan proposal",
  },
  extraFaqs: [
    {
      question: "Do Indians need a visa for Kazakhstan?",
      answer:
        "Kazakhstan offers visa-free entry for Indian passport holders on short tourist stays. Terms can change, so we confirm the current validity and duration before you book.",
    },
    {
      question: "How long is the flight from Mumbai to Kazakhstan?",
      answer: "About 4.5 to 5 hours to Almaty.",
    },
    {
      question: "What is there to see in Kazakhstan?",
      answer:
        "Almaty and the Tian Shan mountains, Charyn Canyon, the Kolsai Lakes and Big Almaty Lake, the Shymbulak ski resort, and the modern capital Astana.",
    },
    {
      question: "What affects the price of a Kazakhstan tour package?",
      answer:
        "Whether you add Astana, the season, the day trips you choose, the hotel category and who is travelling. Every proposal is itemised so you can see what is included.",
    },
  ],
};

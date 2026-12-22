import type { DestinationSeo } from "./types";

/**
 * Search Console, 5 Nov to 19 Dec 2026 (impressions, average position):
 *   "sri lanka tour"                       18, 50.6
 *   "sri lanka trip"                       11, 39.4
 *   "sri lanka tour packages from mumbai"   9, 55.8
 *   "india tour to sri lanka"               4, 75.0
 * The page had 99 impressions at position 50.0.
 *
 * Facts come from the Sri Lanka destination page. No prices are stated.
 */
export const sriLanka: DestinationSeo = {
  title: "Sri Lanka Tour Packages from Mumbai",
  description:
    "Sri Lanka tour packages from Mumbai: a 3-hour direct flight, 7 to 10 nights of Sigiriya, Ella, a Yala safari, Galle and the beaches. ETA filed for you.",
  updated: "2026-12-22", // copy first published
  h1: "Sri Lanka tour packages from Mumbai",
  answerLead:
    "Looking for a Sri Lanka tour package from Mumbai? Colombo is a direct flight of about two and a half to three hours. Most of our Sri Lanka trips run seven to ten nights through Sigiriya, the Ella tea country, a Yala safari, Galle Fort and the coast, and we file the ETA for Indian passport holders.",
  plan: {
    eyebrow: "Sri Lanka from Mumbai",
    title: "How a Sri Lanka trip is put together",
    lede: "Distances are short, so a lot fits into one trip without it feeling rushed.",
    items: [
      {
        label: "Culture",
        text: "Sigiriya's rock fortress and frescoes, best climbed at opening before the heat builds.",
      },
      {
        label: "Hill country",
        text: "Ella's tea estates and the train ride across the Nine Arches Bridge.",
      },
      {
        label: "Safari",
        text: "Yala National Park, leopard, elephant and sloth bear country, folded easily into a beach and culture trip.",
      },
      {
        label: "Coast",
        text: "Galle Fort's Dutch-colonial ramparts in the late afternoon, and beaches on both coasts.",
      },
      {
        label: "Flying and visa",
        text: "About 2.5 to 3 hours direct from Mumbai to Colombo. The Sri Lanka ETA is straightforward for Indian passport holders, and we file it.",
      },
    ],
    closing:
      "Tell us your dates and who is travelling, and our team replies within one working day with an itemised Sri Lanka proposal.",
    links: [{ href: "/destinations/maldives", label: "Add the Maldives" }],
    cta: "Plan a Sri Lanka trip",
  },
  cost: {
    eyebrow: "Sri Lanka tour package cost",
    title: "What moves the price of a Sri Lanka trip",
    lede: "These are the choices that change the number most.",
    items: [
      {
        label: "When you travel",
        text: "November to April is the season most Indian travellers choose for the west and south coasts, and the shoulder months either side are better value.",
      },
      {
        label: "Number of nights",
        text: "Seven to ten nights covers the island. Adding the Maldives makes it ten to twelve.",
      },
      {
        label: "Hotels",
        text: "Boutique hill-country hotels, stays near Yala and south-coast beach hotels are each priced differently, and we name every hotel in the proposal.",
      },
      {
        label: "The safari",
        text: "A Yala safari adds game drives to the trip, and the proposal lists them.",
      },
      {
        label: "Who is travelling",
        text: "Family rooms, a private vehicle and group size change the per-person figure.",
      },
    ],
    closing:
      "We do not publish a single Sri Lanka price. Tell us your dates and who is travelling, and the itemised proposal comes back within one working day.",
    links: [],
    cta: "Get a Sri Lanka proposal",
  },
  extraFaqs: [
    {
      question: "How many days are enough for a Sri Lanka trip from India?",
      answer:
        "Seven to ten nights covers Sigiriya, the Ella hill country, a Yala safari and the coast without rushing. With the Maldives added, plan ten to twelve nights.",
    },
    {
      question: "How long is the flight from Mumbai to Sri Lanka?",
      answer: "About 2.5 to 3 hours, direct to Colombo.",
    },
    {
      question: "Do Indians need a visa for Sri Lanka?",
      answer:
        "Indian passport holders need a Sri Lanka ETA, which is straightforward. We file it as part of your booking.",
    },
    {
      question: "What is the best time to visit Sri Lanka from India?",
      answer:
        "November to April for the west and south coasts and the cultural triangle. May to September is the dry season on the east coast. April and September to October are good-value shoulder months.",
    },
  ],
};

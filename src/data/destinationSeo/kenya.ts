import type { DestinationSeo } from "./types";

/**
 * Search Console, last 3 months to Dec 2026 (impressions, average position):
 *   "kenya tour packages"             198, 47.5
 *   "kenya packages"                  154, 35.3
 *   "kenya tour packages from mumbai" 140, 42.0
 *   "kenya travel packages"           115, 41.9
 *   "kenya tours"                     102, 39.5
 *   "kenya packages from india"        50, 31.1
 * Kenya is the site's most-shown page (1.2K impressions) with no click yet.
 *
 * There is no Kenya package page. Facts come from the Kenya destination page.
 * No prices are stated.
 */
export const kenya: DestinationSeo = {
  title: "Kenya Safari Tour Packages from Mumbai",
  description:
    "Kenya tour packages from Mumbai and India: Maasai Mara safaris of 4 to 6 nights across two camps, balloon flights at sunrise, and the eTA filed for you.",
  h1: "Kenya safari tour packages from Mumbai",
  answerLead:
    "Looking for a Kenya tour package from Mumbai? Nairobi is about five and a half to six and a half hours away, direct or with one Gulf connection. Most of our Kenya trips are four to six nights on safari in the Maasai Mara, split across two camps, and we prepare and file the Kenya eTA before you fly.",
  plan: {
    eyebrow: "Kenya from Mumbai",
    title: "How a Kenya safari is put together",
    lede: "A Kenya trip is built around the Maasai Mara, with the rest of the itinerary shaped by how much time you have.",
    items: [
      {
        label: "The safari",
        text: "Four to six nights in the Maasai Mara, usually split across two camps, with game drives at dawn and dusk when the animals are moving.",
      },
      {
        label: "The balloon flight",
        text: "A hot-air balloon over the plains at sunrise is the most requested addition, finished with breakfast where the balloon lands.",
      },
      {
        label: "Before or after the Mara",
        text: "A day in Nairobi for the elephant orphanage and the Giraffe Centre, or a boat trip on Lake Nakuru or Lake Naivasha.",
      },
      {
        label: "Flying from Mumbai",
        text: "About 5.5 to 6.5 hours to Nairobi, direct or with one Gulf connection.",
      },
      {
        label: "Visa",
        text: "Indian travellers need a Kenya eTA, and we prepare and file it ahead of travel.",
      },
    ],
    closing:
      "Tell us your dates and who is travelling, and a consultant replies within one working day with an itemised Kenya proposal, camps named.",
    links: [
      { href: "/destinations/dubai", label: "Add a Dubai stopover" },
      { href: "/services", label: "Visa, flights and on-ground arrangements" },
      { href: "/packages", label: "See all tour packages" },
    ],
    cta: "Plan a Kenya safari",
  },
  cost: {
    eyebrow: "Kenya tour package cost",
    title: "What moves the price of a Kenya safari",
    lede: "Safari pricing is driven by a few choices more than by the destination itself. These change the number most.",
    items: [
      {
        label: "The camp",
        text: "We choose camps for their location and guiding first and star rating second, and the camp is the largest single line in a safari quote.",
      },
      {
        label: "When you travel",
        text: "The wildebeest migration season and holiday weeks are in highest demand, and quieter months cost less.",
      },
      {
        label: "Nights on safari",
        text: "Each extra night in the Mara adds park fees, game drives and camp costs, which is why most trips settle at four to six nights.",
      },
      {
        label: "Add-ons",
        text: "The balloon flight, a Maasai village visit and a Nairobi day are priced separately, and we list which are included.",
      },
      {
        label: "Who is travelling",
        text: "Private vehicles, family tents and group size change the per-person figure.",
      },
    ],
    closing:
      "We do not publish a single Kenya price. Tell us your dates and who is travelling, and the itemised proposal comes back within one working day.",
    links: [],
    cta: "Get a Kenya proposal",
  },
  extraFaqs: [
    {
      question: "How many days do I need for a Kenya safari from Mumbai?",
      answer:
        "Four to six nights on safari is the usual length, split across two camps in the Maasai Mara. Add a night in Nairobi if you want a city day for the elephant orphanage and the Giraffe Centre.",
    },
    {
      question: "How long is the flight from Mumbai to Kenya?",
      answer: "About 5.5 to 6.5 hours to Nairobi, direct or with one Gulf connection.",
    },
    {
      question: "Do Indian travellers need a visa for Kenya?",
      answer:
        "Indian travellers need a Kenya eTA (Electronic Travel Authorisation). We prepare and file it as part of your booking.",
    },
    {
      question: "What affects the cost of a Kenya tour package from India?",
      answer:
        "The camps you stay in, the season, the number of nights on safari, add-ons such as the balloon flight, and who is travelling. Every proposal is itemised so you can see what is included.",
    },
  ],
};

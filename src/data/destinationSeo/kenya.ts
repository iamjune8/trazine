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
 * Search Console, 5 Nov to 19 Dec 2026: 1,578 impressions at position 41.9.
 * Newer queries: "kenya trip packages" 142, "kenya holiday packages" 79,
 * "kenya summer holiday from india", "kenya honeymoon packages from india",
 * "masai mara packages from mumbai". The trip-type and season blocks below
 * answer those, using only facts from the Kenya page.
 *
 * There is no Kenya package page. Facts come from the Kenya destination page.
 * No prices are stated.
 */
export const kenya: DestinationSeo = {
  title: "Kenya Tour Packages from Mumbai",
  description:
    "Kenya tour and safari packages from Mumbai and India: 4 to 6 nights in the Maasai Mara across two camps, a sunrise balloon flight. eTA filed for you.",
  updated: "2026-12-23", // link to the travel-agent questions guide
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
      "Tell us your dates and who is travelling, and our team replies within one working day with an itemised Kenya proposal, camps named.",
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
    links: [
      {
        href: "/guides/questions-before-paying-travel-agent",
        label: "Questions to ask before you pay a travel agent",
      },
    ],
    cta: "Get a Kenya proposal",
  },
  extraSections: [
    {
      eyebrow: "Kenya holiday packages",
      title: "Kenya packages for honeymoons, families and groups",
      lede: "The same Maasai Mara safari is set up differently depending on who is travelling.",
      items: [
        {
          label: "Honeymoons and anniversaries",
          text: "A camp deck facing a waterhole or the open plain, dinner under lanterns by the fire, and the sunrise balloon flight finished with breakfast where the balloon lands.",
        },
        {
          label: "Families",
          text: "Family tents and a private vehicle let the safari run at the pace of the youngest traveller: game drives at dawn and dusk, and quiet afternoons at camp.",
        },
        {
          label: "Small groups",
          text: "Small-group and private trips are both arranged, with vehicles and camps matched to the size of the group.",
        },
        {
          label: "Photography",
          text: "Dawn and dusk drives give the best light, and the balloon flight shows the plains from above.",
        },
      ],
      closing:
        "Tell us who is travelling and your dates, and our team sends an itemised Kenya proposal within one working day.",
      links: [
        { href: "/guides/fixed-departure-or-private-tour", label: "Group trip or private tour?" },
        { href: "/contact", label: "Visit or call our Kurla West office" },
      ],
      cta: "Plan a Kenya trip",
    },
    {
      eyebrow: "Best time for a Kenya safari",
      title: "The best months for a Kenya safari from India",
      lede: "Kenya's seasons decide how much wildlife you see, how busy the camps are and what the trip costs.",
      items: [
        {
          label: "July to October",
          text: "The dry season and the Great Migration's river crossings: the best window for wildlife, and the busiest.",
        },
        {
          label: "January to February",
          text: "A second dry window, quieter than the migration months, with strong game viewing throughout.",
        },
        {
          label: "March to May, and November",
          text: "The rainy seasons: green landscapes and fewer travellers, at a noticeably better rate.",
        },
        {
          label: "Booking ahead",
          text: "The migration months and holiday weeks are in highest demand, so camps for July to October are worth requesting early.",
        },
      ],
      closing:
        "Tell us the months you can travel and we suggest the dates and camps that suit them.",
      links: [],
      cta: "Ask about Kenya dates",
    },
  ],
  extraFaqs: [
    {
      question: "Can you plan a Maasai Mara package from Mumbai?",
      answer:
        "Yes. Every Kenya trip we plan is built around the Maasai Mara (also spelled Masai Mara), usually four to six nights across two camps, with the flight from Mumbai to Nairobi and the Kenya eTA handled by our team.",
    },
    {
      question: "What is the best time to visit Kenya from India?",
      answer:
        "July to October is the dry season and the time of the Great Migration's river crossings, the best window for wildlife and the busiest. January and February are a quieter dry window. March to May and November are the rainy seasons, with fewer travellers and better rates.",
    },
    {
      question: "Is Kenya good for a honeymoon from India?",
      answer:
        "Yes. Kenya is a well-established honeymoon choice for couples who want adventure and scenery over a beach: a private-tented camp in the Maasai Mara, dinner by the fire and a sunrise balloon flight. It also pairs with a Dubai stopover on the way home.",
    },
    {
      question: "What is included in a Kenya safari package?",
      answer:
        "Each proposal names the camps and lists the nights on safari, game drives and park fees. Flights from Mumbai and the eTA are included when you ask us to handle them. The balloon flight, a Maasai village visit and a Nairobi day are priced separately, and the proposal says which are included.",
    },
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

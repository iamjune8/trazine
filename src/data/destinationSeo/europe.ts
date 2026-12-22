import type { DestinationSeo } from "./types";

/**
 * Keyword targets come from Ubersuggest (India, English, Nov 2026):
 *   "tour packages for europe from mumbai"  ~1.9K/mo, difficulty 23
 *   "europe tour packages from mumbai"      ~1.6K/mo, difficulty 34
 *   "europe tour cost from india"           ~1.6K/mo, difficulty 45
 *   "europe tour package price from india"  ~110/mo,  difficulty 16
 *
 * Search Console, 5 Nov to 19 Dec 2026: "east europe tour packages from
 * mumbai" 97 impressions at 53.6, "scandinavia tour packages from mumbai" 54
 * at 53.3. The region blocks below answer those, using only the countries and
 * places the Europe page already covers. The Baltic states are not on the
 * page, so they are not mentioned.
 */
export const europe: DestinationSeo = {
  title: "Europe Tour Packages from Mumbai",
  description:
    "Europe tour packages from Mumbai: Western, Central and Eastern Europe and Scandinavia, with Schengen visa filing, flights and hotels arranged by our team.",
  updated: "2026-12-23", // link to the travel-agent questions guide
  answerLead:
    "Looking for Europe tour packages from Mumbai? We design private Europe itineraries around two or three countries, with flights from Mumbai, Schengen visa filing, hotels and transfers, handled by our team from the first enquiry to the flight home.",
  plan: {
    eyebrow: "Europe by region",
    title: "Western, Central and Eastern Europe, and Scandinavia",
    lede: "Every region below can be planned from Mumbai, usually as two or three countries per trip under one Schengen visa.",
    items: [
      {
        label: "Western Europe",
        text: "Paris and London joined by the Eurostar in about two hours, with Amsterdam's canals and Bruges an easy detour either side. A London stop needs its own UK visa.",
      },
      {
        label: "Central Europe",
        text: "Switzerland's high passes and mountain railways, Vienna, Salzburg and Hallstatt in Austria, and Bavaria's castles in Germany.",
      },
      {
        label: "Eastern Europe",
        text: "Prague, Budapest, Kraków, Dubrovnik and Bran Castle in Romania: the region for discovery and value.",
      },
      {
        label: "Scandinavia and Iceland",
        text: "Norway's fjords, Copenhagen, Stockholm, Helsinki and Lapland, and Iceland's waterfalls and glacier lagoons.",
      },
    ],
    closing:
      "Tell us which region interests you and how many nights you have, and our team suggests a route that fits.",
    links: [
      {
        href: "/guides/how-many-countries-first-europe-trip",
        label: "How many countries a first Europe trip should cover",
      },
    ],
    cta: "Plan a Europe tour",
  },
  cost: {
    eyebrow: "Europe tour cost from India",
    title: "What a Europe tour costs, and what moves the price",
    lede: "There is no single Europe package price, because the same two weeks can cost very different amounts depending on how it is built. These are the five things that move the number most.",
    items: [
      {
        label: "When you travel",
        text: "Flights and hotels from Mumbai cost noticeably more in the northern summer and around Christmas than in the shoulder months either side.",
      },
      {
        label: "How many countries",
        text: "Every extra country adds a train or flight, a hotel change and a day of transit. Two or three countries over two weeks costs less, and feels better, than six.",
      },
      {
        label: "Hotel category",
        text: "Central hotels in older cities cost more than modern ones near the station. We tell you what the difference buys before you choose.",
      },
      {
        label: "Who is travelling",
        text: "Family rooms, children's fares and group size all change the per-person figure, in both directions.",
      },
      {
        label: "What you want us to handle",
        text: "Visa filing, Schengen-compliant insurance, forex, rail passes and guided days can each be included or left out of the proposal.",
      },
    ],
    closing:
      "Send us your rough dates and who is travelling, and you get an itemised proposal within one working day, with what is included and what is not stated plainly.",
    links: [
      {
        href: "/guides/schengen-visa-from-india-guide",
        label: "Schengen visa guide for Indian travellers",
      },
      {
        href: "/guides/how-many-countries-first-europe-trip",
        label: "How many countries a first Europe trip should cover",
      },
      {
        href: "/guides/questions-before-paying-travel-agent",
        label: "Questions to ask before you pay a travel agent",
      },
    ],
  },
  extraSections: [
    {
      eyebrow: "East Europe tour packages from Mumbai",
      title: "Eastern Europe tours: Prague, Budapest, Kraków and Dubrovnik",
      lede: "Eastern Europe is where a Europe trip turns toward discovery and value. The cities are far apart, so two of them make the best anchors.",
      items: [
        {
          label: "Czech Republic",
          text: "Prague's Charles Bridge at dawn, Prague Castle and the Old Town Square clock, and Český Krumlov as a full-day trip.",
        },
        {
          label: "Hungary",
          text: "Budapest's Parliament lit over the Danube, the Széchenyi thermal baths and a Danube dinner cruise.",
        },
        {
          label: "Poland",
          text: "Warsaw's rebuilt old town and Kraków's untouched one, with the Wieliczka Salt Mine just outside Kraków.",
        },
        {
          label: "Croatia",
          text: "Dubrovnik's city walls above the Adriatic, a boat trip to the Elaphiti Islands, and Plitvice Lakes inland.",
        },
        {
          label: "Romania",
          text: "Bran Castle, Braşov's Saxon old town and the Carpathian villages, for travellers who want the road less taken.",
        },
      ],
      closing:
        "One Schengen visa covers these five countries. We file it and plan the flights between the cities.",
      links: [{ href: "/guides/schengen-visa-from-india-guide", label: "Schengen visa guide" }],
      cta: "Plan an Eastern Europe tour",
    },
    {
      eyebrow: "Scandinavia tour packages from Mumbai",
      title: "Scandinavia tours: Norway, Denmark, Sweden, Finland and Iceland",
      lede: "This part of Europe asks for restraint. We plan two or three of the five, never all of them on one trip.",
      items: [
        {
          label: "Norway",
          text: "A fjord cruise on the Geirangerfjord or Nærøyfjord, the Flåm Railway and Bergen's old wharf.",
        },
        {
          label: "Denmark",
          text: "Copenhagen's Nyhavn harbour, Tivoli Gardens after dark and a bike-led day through the city.",
        },
        {
          label: "Sweden",
          text: "Stockholm's old town across fourteen islands, the Vasa Museum and an archipelago boat trip.",
        },
        {
          label: "Finland",
          text: "Helsinki's harbour and design district, or Lapland's huskies and Northern Lights in winter.",
        },
        {
          label: "Iceland",
          text: "The Golden Circle, the Blue Lagoon and a glacier lagoon day. Iceland is worth its own nights.",
        },
        {
          label: "Northern Lights",
          text: "Norway and Finnish Lapland in the winter window. Summer brings the long Nordic days instead.",
        },
      ],
      closing:
        "Tell us the season you can travel and which sights matter most, and we build the Scandinavia route around them.",
      links: [],
      cta: "Plan a Scandinavia tour",
    },
  ],
  extraFaqs: [
    {
      question: "Do you plan Eastern Europe tour packages from Mumbai?",
      answer:
        "Yes. We plan Eastern Europe trips through Prague, Budapest, Kraków, Dubrovnik and Romania's Carpathians, usually two cities as anchors with flights between them. All of these countries are covered by one Schengen visa, which we file for you.",
    },
    {
      question: "Can you plan a Scandinavia tour from Mumbai?",
      answer:
        "Yes. We plan Norway, Denmark, Sweden, Finland and Iceland, choosing two or three of them per trip. Norway's fjords and the Flåm Railway, Copenhagen and Stockholm are the most requested.",
    },
    {
      question: "When can I see the Northern Lights on a Europe trip?",
      answer:
        "In the winter window, in Norway or in Finnish Lapland. Summer brings the long Nordic days instead, when the sky stays light late into the night.",
    },
    {
      question: "How much does a Europe tour package from Mumbai cost?",
      answer:
        "It depends on your dates, the number of countries, hotel category, group size and how much you want us to handle, so we do not publish one fixed price. Every enquiry gets an itemised proposal within one working day, so you can see exactly where the money goes before you commit.",
    },
    {
      question: "How many days do I need for a Europe trip from India?",
      answer:
        "Ten to fifteen days works well for two or three countries. We plan fewer stops with longer stays rather than a different city every night, because that is the version of Europe people remember. Our guide to how many countries a first Europe trip should cover goes through it in detail.",
    },
    {
      question: "Do you arrange the Schengen visa as part of a Europe package?",
      answer:
        "Yes. We prepare and file the Schengen application and plan the itinerary around your appointment dates. The United Kingdom is not in the Schengen area, so a UK stop needs its own visa on its own timeline, and we file that too.",
    },
    {
      question: "Are flights from Mumbai included in your Europe tour packages?",
      answer:
        "Flights from Mumbai are quoted as part of the itinerary, including open-jaw routings where you fly into one city and out of another. If you prefer to book flights yourself, we plan the land arrangements around them.",
    },
    {
      question: "Which Europe tour is best for a first-time traveller from India?",
      answer:
        "For a first trip we usually suggest two or three countries that connect easily, such as France with Switzerland, or Italy with Switzerland, rather than a rushed multi-country circuit. Tell us your dates and who is travelling and we will recommend a route.",
    },
  ],
};

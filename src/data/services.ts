/**
 * What the company does beyond drawing up an itinerary. These are the
 * practical services that decide whether a Mumbai-originating trip actually
 * happens — visas above all.
 */

export type Service = {
  slug: string;
  title: string;
  summary: string;
  detail: string;
  points: string[];
  /** Lucide-style icon key, rendered from src/components/ui/Icon.tsx */
  icon: "compass" | "stamp" | "plane" | "shield" | "wallet" | "headset";
  /** Present only on services with their own banner treatment (see CorporateAndLeisureBanners.tsx) — everything else renders in the plain icon grid. */
  image: string | null;
};

export const services: Service[] = [
  {
    slug: "itinerary-design",
    title: "Itinerary design",
    summary:
      "A journey built around your dates, pace and the people travelling — not a package with your name typed into it.",
    detail:
      "We start with a conversation, not a brochure. How many nights you genuinely have, who is travelling and how they walk, what you would regret missing, and what budget the whole thing has to sit inside. What comes back is a day-by-day plan with the reasoning attached — why this order, why this many nights here, what we deliberately left out.",
    points: [
      "Route and pacing designed around your actual dates",
      "Hotels chosen for location first, star rating second",
      "Timed-entry tickets sequenced so days hold together",
      "Two revisions included as standard, and usually more",
    ],
    icon: "compass",
    image: null,
  },
  {
    slug: "visa-assistance",
    title: "Visa assistance",
    summary:
      "Schengen, UK, UAE and the full range of Southeast Asian and Indian Ocean e-visas — prepared, checked and filed for whichever countries your itinerary needs.",
    detail:
      "Refusals are almost never about the traveller; they are about paperwork. For our Premium Luxury circuits we prepare the full Schengen document set, confirm which member state your application belongs to, and book the VFS biometrics appointment. For UK we file separately, since it sits outside Schengen. For our Easy & Affordable destinations — UAE, Southeast Asia, the Maldives, Sri Lanka, Nepal, Thailand and Kenya — we handle whichever e-visa, eTA or visa-free entry formality each country currently requires, as one part of the same conversation.",
    points: [
      "Schengen — one filing covers most of a European circuit",
      "UK Standard Visitor visa, filed separately",
      "UAE e-visa, filed in-house",
      "E-visas and eTAs across Southeast Asia, the Maldives, Sri Lanka, Nepal, Thailand and Kenya",
      "Honest timelines — we will tell you if your dates are too tight",
    ],
    icon: "stamp",
    image: null,
  },
  {
    slug: "flights-ticketing",
    title: "Flights & ticketing",
    summary:
      "Flight ticketing out of Mumbai, including the open-jaw and multi-city routings that consolidator sites quietly hide.",
    detail:
      "Booking into Paris and home out of Zürich costs less than most travellers expect and saves an entire day of backtracking — but it is exactly the fare online engines are worst at showing. We hold seats through the visa process where the airline allows it, so an approval that arrives late does not cost you the fare you were quoted.",
    points: [
      "Open-jaw and multi-city fares",
      "Seats held through visa processing where permitted",
      "Group and corporate fares",
      "Rebooking support when schedules change mid-trip",
    ],
    icon: "plane",
    image: null,
  },
  {
    slug: "travel-insurance",
    title: "Travel insurance & forex",
    summary:
      "Schengen-compliant cover, currency and forex cards arranged before you leave Mumbai.",
    detail:
      "Schengen requires medical cover of at least €30,000 and the policy has to be in the file at application time. We arrange compliant cover, flag the pre-existing-condition declarations that people routinely miss, and organise foreign currency and a multi-currency forex card for collection before departure.",
    points: [
      "Schengen-compliant medical cover",
      "Senior-citizen and pre-existing-condition policies",
      "Multi-currency forex cards and cash",
      "Claims support while you are still travelling",
    ],
    icon: "shield",
    image: null,
  },
  {
    slug: "on-ground",
    title: "On-ground arrangements",
    summary:
      "Transfers, rail passes, guides and the tickets that sell out three months ahead.",
    detail:
      "The unglamorous half of a good trip. Airport transfers that are actually waiting for you, rail passes costed against your real route, licensed English- or Hindi-speaking guides, and early bookings for the handful of attractions — Jungfraujoch, the Warner Bros. studio tour, Burj Khalifa at sunset — that are gone months in advance.",
    points: [
      "Private airport and inter-city transfers",
      "Swiss Travel Pass, Eurail and point-to-point rail",
      "English- and Hindi-speaking licensed guides",
      "Advance booking for high-demand attractions",
      "Jain, vegetarian and Halal dining arranged in advance",
    ],
    icon: "wallet",
    image: null,
  },
  {
    slug: "support",
    title: "Support while you travel",
    summary:
      "Our team stays reachable on WhatsApp for the whole journey, on Indian time and local time.",
    detail:
      "Support continues after the trip is paid for. Our team keeps your confirmations, stays reachable on WhatsApp through the journey, and rearranges bookings when a train is cancelled or the weather closes a mountain railway for the day.",
    points: [
      "Support from the first enquiry to your return",
      "WhatsApp support across both time zones",
      "All confirmations in a single travel wallet",
      "Live rebooking when plans change on the ground",
    ],
    icon: "headset",
    image: null,
  },
];

/** The three booking steps shown on the homepage and the services page. */
export const approach = [
  {
    step: "01",
    title: "Send your enquiry",
    body: "Call, WhatsApp or fill in the enquiry form with your destination, travel dates, number of travellers and budget.",
  },
  {
    step: "02",
    title: "Receive an itemised quote",
    body: "Within one working day you receive a day-by-day itinerary with hotels named, inclusions and exclusions listed, and the cost of each part shown.",
  },
  {
    step: "03",
    title: "Confirm, and we book",
    body: "Once you approve the quote, we book the flights and hotels, file the visa, arrange insurance and transfers, and send every confirmation before you travel.",
  },
] as const;

export const stats = [
  { value: "5", suffix: "+", label: "Years planning journeys" },
  { value: "1,000", suffix: "+", label: "Happy customers" },
  // Static, non-numeric value: Counter no-ops on it (see
  // src/components/motion/Counter.tsx). Keep this slot to claims that can be
  // verified; an accreditation goes here only once its number is issued.
  { value: "Mumbai", suffix: "", label: "Kurla West office, visits welcome" },
  { value: "4", suffix: "", label: "Services: packages, flights, visas, insurance & forex" },
] as const;

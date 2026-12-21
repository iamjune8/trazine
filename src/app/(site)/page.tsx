import type { Metadata } from "next";

import { Hero } from "@/components/sections/Hero";
import { StatsBand } from "@/components/sections/StatsBand";
import { SeasonalPlanner } from "@/components/sections/SeasonalPlanner";
import { DestinationsShowcase } from "@/components/sections/DestinationsShowcase";
import { AboutCompany } from "@/components/sections/AboutCompany";
import { Approach } from "@/components/sections/Approach";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CorporateAndLeisureBanners } from "@/components/sections/CorporateAndLeisureBanners";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQSection } from "@/components/sections/FAQSection";
import { PopularTrips } from "@/components/sections/PopularTrips";
import { DestinationGallerySection } from "@/components/sections/DestinationGallery";
import { CTABand } from "@/components/sections/CTABand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Europe & Asia Tour Packages from Mumbai | Travel Magazine (Travzine)",
  description:
    "Travel Magazine Tours & Travels, Mumbai: Premium Luxury tours across Europe and Easy & Affordable holidays across Asia and the Gulf, with air tickets, visas and insurance.",
  path: "/",
  image: {
    url: "/og/travzine-home-v2-1200x627.jpg",
    width: 1200,
    height: 627,
    alt: "Travel Magazine Tours & Travels — Two ways to travel, planned as though we were coming with you. A family laughs in an infinity pool at sunset with the Burj Khalifa behind them.",
  },
});

// Safety net alongside the admin's on-demand revalidatePath() calls: some
// hosts don't reliably honor on-demand revalidation across process restarts,
// so this guarantees admin edits (testimonials, destinations, etc.) surface
// within a minute regardless.
export const revalidate = 60;

export default function HomePage() {
  return (
    <>
      <Hero />
      <SeasonalPlanner />
      <StatsBand />
      <DestinationsShowcase />

      <AboutCompany />
      <Approach />
      <ServicesSection />
      <CorporateAndLeisureBanners />
      <Testimonials />
      <PopularTrips />
      <FAQSection />
      <DestinationGallerySection />
      <CTABand />
    </>
  );
}

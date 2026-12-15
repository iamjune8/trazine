import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "../globals.css";

/**
 * Its own root layout, apart from the public site: ticket pages carry names
 * and PNRs, so they load no analytics, session recording or ad pixels, and
 * print cleanly without the site header and footer.
 */

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Your flight ticket · Travel Magazine Tours & Travels",
  robots: { index: false, follow: false, nocache: true },
  // The link itself is the key to the ticket: never leak it to other sites.
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function TicketLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${playfair.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-paper-2 font-sans text-ink antialiased print:bg-white">{children}</body>
    </html>
  );
}

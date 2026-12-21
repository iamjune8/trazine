"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { Logo } from "./Logo";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { useEnquiry } from "@/components/enquiry/EnquiryContext";
import { useSiteSettings } from "@/components/site/SiteSettingsContext";
import { site, whatsappLink } from "@/data/site";
import { cn } from "@/lib/utils";
import { trackEvent, trackConversion } from "@/lib/analytics";

/**
 * Site header in the booking-site layout: a thin contact bar on top, then a
 * white bar with the wordmark, icon links to what can be booked, a "More"
 * list for the rest, and the Enquire button.
 *
 * The contact bar scrolls away; the white bar stays pinned (sticky, in the
 * page flow, so nothing underneath needs padding to clear it).
 */

type NavItem = { label: string; href: string; icon: IconName; short?: string };

const MAIN_NAV: readonly NavItem[] = [
  { label: "Flights", href: "/flights", icon: "plane" },
  { label: "Holiday Packages", short: "Packages", href: "/packages", icon: "suitcase" },
  { label: "Destinations", href: "/destinations", icon: "globe" },
  { label: "Visa & Services", short: "Services", href: "/services", icon: "stamp" },
];

const MORE_NAV: readonly NavItem[] = [
  { label: "Travel guides", href: "/guides", icon: "compass" },
  { label: "About us", href: "/about", icon: "headset" },
  { label: "Contact", href: "/contact", icon: "pin" },
  { label: "B2B partners", href: "/b2b-partners", icon: "users" },
];

const ALL_NAV = [...MAIN_NAV, ...MORE_NAV];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function callClick(source: string) {
  trackEvent("call_click", { source });
  trackConversion(process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_CALL);
}

function TopBar() {
  const settings = useSiteSettings();
  return (
    <div className="hidden border-b border-line bg-paper-2 text-[0.8125rem] text-ink-2 md:block">
      <div className="mx-auto flex h-10 w-full max-w-[84rem] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <a
          href={`mailto:${settings.email}`}
          onClick={() => trackEvent("email_click", { source: "top-bar" })}
          className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-navy"
        >
          <Icon name="mail" size={15} className="text-navy" />
          {settings.email}
        </a>
        <div className="flex items-center gap-6">
          <Link
            href="/b2b-partners"
            className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-navy"
          >
            <Icon name="users" size={15} className="text-navy" />
            B2B partners
          </Link>
          <a
            href={whatsappLink(settings.whatsapp, "Hello, I'd like help planning a trip.")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackEvent("whatsapp_click", { source: "top-bar" });
              trackConversion(process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP);
            }}
            className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-navy"
          >
            <Icon name="whatsapp" size={15} className="text-success" />
            WhatsApp
          </a>
          <a
            href={settings.phoneHref}
            onClick={() => callClick("top-bar")}
            className="inline-flex items-center gap-2 font-bold text-ink transition-colors hover:text-navy"
          >
            <Icon name="phone" size={15} className="text-navy" />
            {settings.phone}
          </a>
        </div>
      </div>
    </div>
  );
}

/** "More ▾": a disclosure list of the remaining pages. */
function MoreMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const active = MORE_NAV.some((item) => isActive(pathname, item.href));

  const [priorPathname, setPriorPathname] = useState(pathname);
  if (pathname !== priorPathname) {
    setPriorPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="header-more"
        className={cn(
          "inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[0.9375rem] font-bold transition-colors hover:text-navy",
          active ? "text-navy" : "text-ink",
        )}
      >
        More
        <Icon
          name="chevron-down"
          size={16}
          className={cn("transition-transform duration-200", open && "rotate-180")}
        />
      </button>
      {open ? (
        <ul
          id="header-more"
          className="absolute right-0 top-full z-10 mt-2 w-56 rounded-2xl border border-line bg-paper p-2 shadow-[0_24px_48px_-24px_rgba(12,26,99,0.45)]"
        >
          {MORE_NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-semibold text-ink transition-colors hover:bg-navy-soft hover:text-navy aria-[current=page]:text-navy"
              >
                <Icon name={item.icon} size={18} className="text-navy" />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const { open } = useEnquiry();
  const settings = useSiteSettings();
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu on navigation. Adjusted during render rather than
  // in an effect, so the new page never paints with the menu still open.
  const [priorPathname, setPriorPathname] = useState(pathname);
  if (pathname !== priorPathname) {
    setPriorPathname(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock background scroll while the mobile menu is open.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      {/* Keyboard users land here first — skips the whole nav. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-200 focus:rounded-lg focus:bg-navy focus:px-5 focus:py-3 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>

      <TopBar />

      <header
        className={cn(
          "sticky top-0 z-90 border-b bg-paper transition-[box-shadow,border-color] duration-300",
          scrolled || menuOpen
            ? "border-transparent shadow-[0_10px_30px_-18px_rgba(12,26,99,0.35)]"
            : "border-line",
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-[84rem] items-center justify-between gap-4 px-5 sm:h-[4.5rem] sm:px-8 lg:px-12">
          <Link href="/" aria-label={`${site.name} — home`} className="shrink-0 py-1">
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center lg:flex">
            {MAIN_NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-[4.5rem] items-center gap-2 whitespace-nowrap px-3 text-[0.9375rem] font-bold transition-colors hover:text-navy xl:px-4",
                    "after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-full after:bg-navy after:transition-opacity xl:after:inset-x-4",
                    active ? "text-navy after:opacity-100" : "text-ink after:opacity-0",
                  )}
                >
                  <Icon name={item.icon} size={20} className={active ? "text-navy" : "text-ink-2"} />
                  {item.short ? (
                    <>
                      <span className="xl:hidden">{item.short}</span>
                      <span className="hidden xl:inline">{item.label}</span>
                    </>
                  ) : (
                    item.label
                  )}
                </Link>
              );
            })}
            <span className="mx-1 h-6 w-px bg-line-2" aria-hidden="true" />
            <MoreMenu pathname={pathname} />
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <Button onClick={() => open({ source: "header" })} className="px-5">
                <span className="inline-flex items-center gap-2">
                  <Icon name="headset" size={18} />
                  Enquire now
                </span>
              </Button>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-ink transition-colors hover:bg-paper-2 lg:hidden"
            >
              <Icon name={menuOpen ? "close" : "menu"} size={24} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <m.div
            id="mobile-menu"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-16 z-80 bg-paper sm:top-[4.5rem] lg:hidden"
          >
            <nav
              aria-label="Mobile"
              className="flex h-full flex-col overflow-y-auto px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4 sm:px-8"
            >
              <ul className="grid grid-cols-2 gap-3">
                {ALL_NAV.map((item, i) => (
                  <m.li
                    key={item.href}
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.03 + i * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className="flex min-h-[76px] flex-col justify-center gap-2 rounded-2xl border border-line bg-paper px-4 py-3 text-[0.9375rem] font-bold text-ink transition-colors hover:border-navy-line hover:bg-navy-soft aria-[current=page]:border-navy aria-[current=page]:bg-navy-soft aria-[current=page]:text-navy"
                    >
                      <Icon name={item.icon} size={22} className="text-navy" />
                      {item.label}
                    </Link>
                  </m.li>
                ))}
              </ul>

              <div className="mt-auto pt-8">
                <Button
                  size="lg"
                  className="w-full"
                  withArrow
                  onClick={() => {
                    setMenuOpen(false);
                    open({ source: "mobile-menu" });
                  }}
                >
                  Plan your journey
                </Button>
                <a
                  href={settings.phoneHref}
                  onClick={() => callClick("mobile-menu")}
                  className="mt-5 flex min-h-[44px] items-center gap-3 font-semibold text-ink-2"
                >
                  <Icon name="phone" size={17} className="text-navy" />
                  {settings.phone}
                </a>
                <a
                  href={`mailto:${settings.email}`}
                  onClick={() => trackEvent("email_click", { source: "mobile-menu" })}
                  className="mt-1 flex min-h-[44px] items-center gap-3 font-semibold text-ink-2"
                >
                  <Icon name="mail" size={17} className="text-navy" />
                  {settings.email}
                </a>
              </div>
            </nav>
          </m.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

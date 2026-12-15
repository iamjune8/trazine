"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { PackageEnquirySummary } from "@/components/packages/PackageEnquiryModal";

const PackageEnquiryModal = dynamic(
  () => import("@/components/packages/PackageEnquiryModal").then((mod) => mod.PackageEnquiryModal),
  { ssr: false },
);

export type EnquiryDialogSummary = Omit<PackageEnquirySummary, "openedAt">;

/**
 * The short "name, phone, email" enquiry with a pre-filled summary, for any
 * page section that isn't a package page (homepage search, flight results).
 *
 * The dialog is portalled to <body>: sections like the hero are their own
 * stacking context, which would otherwise trap it under later content. It
 * mounts on first open (client only) and then stays mounted so its close
 * animation can play.
 */
export function useEnquiryDialog(): {
  openEnquiry: (summary: EnquiryDialogSummary) => void;
  dialog: ReactNode;
} {
  const [summary, setSummary] = useState<PackageEnquirySummary | null>(null);
  const [mounted, setMounted] = useState(false);

  function openEnquiry(next: EnquiryDialogSummary) {
    setMounted(true);
    setSummary({ ...next, openedAt: Date.now() });
  }

  const dialog = mounted
    ? createPortal(
        <PackageEnquiryModal summary={summary} onClose={() => setSummary(null)} />,
        document.body,
      )
    : null;

  return { openEnquiry, dialog };
}

"use client";

import { Icon } from "@/components/ui/Icon";

/** Opens the browser's print window, where "Save as PDF" downloads the ticket. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-brass px-6 text-sm font-semibold text-ink transition-colors duration-200 hover:bg-ink hover:text-brass-light"
    >
      <Icon name="download" size={16} />
      Download PDF / Print
    </button>
  );
}

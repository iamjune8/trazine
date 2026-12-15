"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

/**
 * On a results page the full search form would fill a phone's first screen,
 * so below the lg breakpoint it folds behind a "Modify search" button.
 * Desktop always shows it.
 */
export function CollapsibleSearch({
  collapsed,
  summary,
  children,
}: {
  collapsed: boolean;
  summary: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(!collapsed);

  return (
    <div className="mt-8">
      {collapsed ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-paper px-5 text-left lg:hidden"
        >
          <span className="min-w-0 truncate text-sm font-medium text-ink">{summary}</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brass px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink">
            <Icon name={open ? "close" : "search"} size={14} />
            {open ? "Close" : "Modify"}
          </span>
        </button>
      ) : null}
      <div
        className={cn(
          "rounded-3xl bg-paper px-4 pb-2 pt-5 sm:px-6 lg:block lg:px-8",
          collapsed && "mt-3 lg:mt-0",
          open ? "block" : "hidden",
        )}
      >
        {children}
      </div>
    </div>
  );
}

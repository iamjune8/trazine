import { cn } from "@/lib/utils";

/**
 * Google's own embed of the office's Business Profile listing. The pin follows
 * that listing, not the address in Settings: if the office moves, replace the
 * embed URL in `@/lib/content/siteSettings` as well.
 */
export function OfficeMap({ src, className }: { src: string; className?: string }) {
  return (
    <div className={cn("w-full overflow-hidden border border-line-2", className)}>
      <iframe
        src={src}
        title="Map showing the Travel Magazine Tours & Travels office location"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-full w-full border-0"
      />
    </div>
  );
}

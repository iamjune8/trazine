const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** 25988 → "₹25,988". */
export function formatInr(amount: number): string {
  return inr.format(amount);
}

/** 470 → "7h 50m". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** 0 → "Non-stop", 1 → "1 stop". */
export function formatStops(stops: number, via = ""): string {
  if (stops === 0) return "Non-stop";
  const label = `${stops} stop${stops === 1 ? "" : "s"}`;
  return via ? `${label} via ${via}` : label;
}

/** Departure-time buckets used by the filter, in the order they show. */
export const TIME_BUCKETS = [
  { id: "early", label: "Before 6 AM", from: 0, to: 6 },
  { id: "morning", label: "6 AM – 12 PM", from: 6, to: 12 },
  { id: "afternoon", label: "12 PM – 6 PM", from: 12, to: 18 },
  { id: "night", label: "After 6 PM", from: 18, to: 24 },
] as const;

export type TimeBucketId = (typeof TIME_BUCKETS)[number]["id"];

export function timeBucketOf(hhmm: string): TimeBucketId {
  const hour = Number(hhmm.slice(0, 2));
  return TIME_BUCKETS.find((bucket) => hour >= bucket.from && hour < bucket.to)?.id ?? "night";
}

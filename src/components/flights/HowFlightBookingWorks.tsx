import { Icon, type IconName } from "@/components/ui/Icon";

const STEPS: readonly { icon: IconName; title: string; text: string }[] = [
  {
    icon: "search",
    title: "Search your route",
    text: "Only flights where we still hold seats are listed, at the fare shown.",
  },
  {
    icon: "check",
    title: "Add passenger details",
    text: "Pick a flight and enter each traveller's passport details. Nothing is charged online.",
  },
  {
    icon: "headset",
    title: "We confirm, then ticket",
    text: "A consultant calls to confirm the seats and the fare. Once you pay, your ticket with the airline PNR is emailed to you.",
  },
];

/** The three-step explainer under the results, so "Book" never surprises anyone. */
export function HowFlightBookingWorks() {
  return (
    <section aria-label="How booking works" className="rounded-3xl bg-navy p-8 text-paper sm:p-10">
      <p className="eyebrow eyebrow-on-dark">How booking works</p>
      <ol className="mt-6 grid gap-8 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brass text-ink">
              <Icon name={step.icon} size={20} />
            </span>
            <div>
              <p className="font-semibold">
                <span className="text-brass-light">{index + 1}.</span> {step.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-paper/70">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

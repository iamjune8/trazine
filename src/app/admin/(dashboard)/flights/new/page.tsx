import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { FlightFareForm } from "../FlightFareForm";
import { createFlightFare } from "../actions";

export const dynamic = "force-dynamic";

export default function NewFlightFarePage() {
  return (
    <div>
      <Link
        href="/admin/flights"
        className="inline-flex items-center gap-1.5 text-sm text-admin-text-3 transition-colors duration-200 hover:text-admin-text"
      >
        <Icon name="chevron-left" size={15} />
        All flight fares
      </Link>
      <h1 className="mt-4 text-2xl font-semibold text-admin-text sm:text-3xl">Add flight</h1>
      <p className="mt-2 max-w-2xl text-sm text-admin-text-3">
        One flight on one date. To sell the same flight on more dates, save it, then use
        &ldquo;Copy to another date&rdquo; on its page.
      </p>
      <FlightFareForm action={createFlightFare} submitLabel="Save flight" />
    </div>
  );
}

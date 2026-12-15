import Link from "next/link";
import { notFound } from "next/navigation";
import { getFlightTicket } from "@/lib/flights/booking/ticket";
import { getSiteSettings } from "@/lib/content/siteSettings";
import { TicketDocument, type TicketContact } from "@/components/ticket/TicketDocument";
import { TicketPending } from "@/components/ticket/TicketPending";
import { PrintButton } from "@/components/ticket/PrintButton";

// Always fresh: the ticket changes when the team confirms payment or adds
// ticket numbers.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }> };

const PRINT_CSS = "@page { size: A4; margin: 12mm; }";

export default async function TicketPage({ params }: Props) {
  const { token } = await params;
  const [ticket, settings] = await Promise.all([getFlightTicket(token), getSiteSettings()]);
  if (!ticket) notFound();

  const contact: TicketContact = { phone: settings.phone, email: settings.email, address: settings.fullAddress };

  return (
    <main className="px-4 py-8 sm:py-12 print:p-0">
      <style>{PRINT_CSS}</style>
      <div className="mx-auto mb-6 flex max-w-[60rem] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/" className="text-sm font-medium text-ink-2 transition-colors hover:text-ink">
          ← travzine.in
        </Link>
        {ticket.status === "confirmed" ? <PrintButton /> : null}
      </div>

      {ticket.status === "confirmed" ? (
        <TicketDocument ticket={ticket} contact={contact} />
      ) : (
        <TicketPending ticket={ticket} contact={contact} />
      )}
    </main>
  );
}

import { Badge } from "@/components/admin/ui/Badge";
import type { PlanCounts, PlanView } from "@/lib/flights/upload/view";

const KIND = {
  create: { tone: "violet", label: "New flight" },
  update: { tone: "success", label: "Update" },
  unchanged: { tone: "neutral", label: "No change" },
  error: { tone: "danger", label: "Skipped" },
} as const;

export function CountChips({ counts }: { counts: PlanCounts }) {
  const chips = [
    { n: counts.create, text: counts.create === 1 ? "new flight" : "new flights", tone: KIND.create.tone },
    { n: counts.update, text: counts.update === 1 ? "update" : "updates", tone: KIND.update.tone },
    { n: counts.unchanged, text: "no change", tone: KIND.unchanged.tone },
    { n: counts.error, text: "skipped", tone: KIND.error.tone },
  ].filter((chip) => chip.n > 0);

  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Badge key={chip.text} tone={chip.tone}>
          {chip.n} {chip.text}
        </Badge>
      ))}
    </div>
  );
}

/** Every row of the sheet and what saving it will do, in sheet order. */
export function UploadPreview({ rows }: { rows: readonly PlanView[] }) {
  return (
    <ul className="divide-y divide-admin-border-soft">
      {rows.map((row) => (
        <li key={row.row} className="grid gap-x-5 gap-y-2 px-5 py-4 sm:grid-cols-[4.5rem_7.5rem_1fr_auto] sm:px-6">
          <span className="text-xs text-admin-text-3">Row {row.row}</span>
          <span>
            <Badge tone={KIND[row.kind].tone}>{KIND[row.kind].label}</Badge>
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-admin-text">{row.label}</p>
            {row.notes.length > 0 ? (
              <p className="mt-1 text-xs text-admin-text-2">{row.notes.join(" · ")}</p>
            ) : null}
            {row.warnings.map((warning) => (
              <p key={warning} className="mt-1 text-xs text-admin-warning">
                {warning}
              </p>
            ))}
            {row.errors.map((error) => (
              <p key={error} className="mt-1 text-xs text-admin-danger">
                {error}
              </p>
            ))}
          </div>
          <div className="flex items-center gap-4 text-xs text-admin-text-2 sm:justify-end">
            {row.pnr ? <span className="font-mono tracking-wider">PNR {row.pnr}</span> : null}
            {row.seats !== null ? (
              <span>
                {row.seats} seat{row.seats === 1 ? "" : "s"}
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

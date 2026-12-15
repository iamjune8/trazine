import type { PlannedRow } from "./plan";

/** What the upload preview shows for one row; no database ids or payloads. */
export type PlanView = {
  readonly row: number;
  readonly kind: PlannedRow["kind"];
  readonly label: string;
  readonly pnr: string | null;
  readonly seats: number | null;
  readonly notes: readonly string[];
  readonly warnings: readonly string[];
  readonly errors: readonly string[];
};

export type PlanCounts = Readonly<Record<PlannedRow["kind"], number>>;

export type PreviewResult =
  | { readonly ok: true; readonly rows: readonly PlanView[]; readonly counts: PlanCounts }
  | { readonly ok: false; readonly error: string };

export type ImportResult =
  | { readonly ok: true; readonly counts: PlanCounts }
  | { readonly ok: false; readonly error: string };

export function toView(planned: PlannedRow): PlanView {
  return {
    row: planned.row,
    kind: planned.kind,
    label: planned.label,
    pnr: planned.kind === "error" ? null : planned.pnr,
    seats: planned.kind === "error" ? null : planned.seats,
    notes: planned.kind === "update" || planned.kind === "create" ? planned.changes : [],
    warnings: planned.kind === "error" ? [] : planned.warnings,
    errors: planned.kind === "error" ? planned.errors : [],
  };
}

export function countKinds(planned: readonly PlannedRow[]): PlanCounts {
  return planned.reduce<PlanCounts>(
    (counts, p) => ({ ...counts, [p.kind]: counts[p.kind] + 1 }),
    { create: 0, update: 0, unchanged: 0, error: 0 },
  );
}

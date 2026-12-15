"use client";

import { useRef, useState, useTransition, type DragEvent } from "react";
import { Card } from "@/components/admin/ui/Card";
import { AdminButton, AdminButtonLink } from "@/components/admin/ui/AdminButton";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import { findTable, type RawRow } from "@/lib/flights/upload/columns";
import { readSpreadsheet } from "@/lib/flights/upload/readSpreadsheet";
import { SpreadsheetError } from "@/lib/flights/upload/zip";
import type { PlanCounts, PlanView } from "@/lib/flights/upload/view";
import { importSeatUpload, previewSeatUpload } from "./actions";
import { CountChips, UploadPreview } from "./UploadPreview";

type Loaded = {
  readonly fileName: string;
  readonly sheetName: string;
  readonly ignored: readonly string[];
  readonly rows: readonly RawRow[];
  readonly preview: readonly PlanView[];
  readonly counts: PlanCounts;
};

type State =
  | { readonly step: "pick"; readonly error?: string }
  | { readonly step: "preview"; readonly loaded: Loaded; readonly error?: string }
  | { readonly step: "saved"; readonly fileName: string; readonly counts: PlanCounts };

const savedSummary = (counts: PlanCounts) =>
  [
    counts.create > 0 && `${counts.create} new flight${counts.create === 1 ? "" : "s"} added`,
    counts.update > 0 && `${counts.update} flight${counts.update === 1 ? "" : "s"} updated`,
    counts.error > 0 && `${counts.error} row${counts.error === 1 ? "" : "s"} skipped`,
  ]
    .filter(Boolean)
    .join(", ") || "Nothing needed changing";

/** Pick a file → see what each row will do → save. */
export function SeatUploader() {
  const [state, setState] = useState<State>({ step: "pick" });
  const [dragging, setDragging] = useState(false);
  const [pending, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  function load(file: File) {
    startTransition(async () => {
      try {
        const table = findTable(await readSpreadsheet(file));
        if (!table.ok) return setState({ step: "pick", error: table.error });

        const result = await previewSeatUpload(table.table.rows);
        if (!result.ok) return setState({ step: "pick", error: result.error });
        setState({
          step: "preview",
          loaded: {
            fileName: file.name,
            sheetName: table.table.sheetName,
            ignored: table.table.ignoredHeadings,
            rows: table.table.rows,
            preview: result.rows,
            counts: result.counts,
          },
        });
      } catch (error) {
        setState({
          step: "pick",
          error:
            error instanceof SpreadsheetError
              ? error.message
              : "Couldn't read that file. Save it from Excel as .xlsx (or .csv) and try again.",
        });
      }
    });
  }

  function save(loaded: Loaded) {
    startTransition(async () => {
      const result = await importSeatUpload(loaded.rows);
      setState(
        result.ok
          ? { step: "saved", fileName: loaded.fileName, counts: result.counts }
          : { step: "preview", loaded, error: result.error },
      );
    });
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) load(file);
  }

  const reset = () => {
    if (input.current) input.current.value = "";
    setState({ step: "pick" });
  };

  if (state.step === "saved") {
    return (
      <Card className="mt-6 p-8">
        <p className="flex items-center gap-2 text-lg font-semibold text-admin-success">
          <Icon name="check" size={20} />
          Saved from {state.fileName}
        </p>
        <p className="mt-2 text-sm text-admin-text-2">{savedSummary(state.counts)}. The website shows the new seats now.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <AdminButtonLink href="/admin/flights" withArrow>
            View flight fares
          </AdminButtonLink>
          <AdminButton variant="outline" icon="upload" onClick={reset}>
            Upload another file
          </AdminButton>
        </div>
      </Card>
    );
  }

  if (state.step === "preview") {
    const { loaded } = state;
    const toSave = loaded.counts.create + loaded.counts.update;
    return (
      <Card className="mt-6 overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-admin-border-soft p-6">
          <div>
            <p className="text-sm font-medium text-admin-text">
              {loaded.fileName}
              {loaded.sheetName === loaded.fileName ? "" : ` · sheet “${loaded.sheetName}”`} ·{" "}
              {loaded.preview.length} row{loaded.preview.length === 1 ? "" : "s"}
            </p>
            <div className="mt-3">
              <CountChips counts={loaded.counts} />
            </div>
            {loaded.ignored.length > 0 ? (
              <p className="mt-3 text-xs text-admin-text-3">Columns not used: {loaded.ignored.join(", ")}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <AdminButton variant="ghost" onClick={reset} disabled={pending}>
              Choose another file
            </AdminButton>
            <AdminButton icon="check" onClick={() => save(loaded)} disabled={pending || toSave === 0}>
              {pending ? "Saving…" : toSave === 0 ? "Nothing to save" : `Save ${toSave} change${toSave === 1 ? "" : "s"}`}
            </AdminButton>
          </div>
        </div>
        {state.error ? (
          <p className="border-b border-admin-border-soft bg-admin-danger/10 px-6 py-3 text-sm text-admin-danger">{state.error}</p>
        ) : null}
        <UploadPreview rows={loaded.preview} />
      </Card>
    );
  }

  return (
    <div className="mt-6">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "admin-glass flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors",
          dragging ? "border-admin-violet bg-admin-violet/10" : "border-admin-border hover:border-admin-violet/60",
          pending && "pointer-events-none opacity-60",
        )}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-admin-violet/15 text-admin-violet">
          <Icon name="upload" size={22} />
        </span>
        <span className="text-base font-medium text-admin-text">
          {pending ? "Reading the sheet…" : "Drop the Excel file here, or click to choose it"}
        </span>
        <span className="text-xs text-admin-text-3">.xlsx or .csv, up to 1,000 rows. Nothing is saved until you confirm.</span>
        <input
          ref={input}
          type="file"
          accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) load(file);
          }}
        />
      </label>
      {state.error ? (
        <p className="mt-4 rounded-xl border border-admin-danger/30 bg-admin-danger/10 px-4 py-3 text-sm text-admin-danger">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

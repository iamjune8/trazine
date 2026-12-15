import { readZip, SpreadsheetError } from "./zip";

/**
 * Reads the cells of an .xlsx workbook as text. Date and time cells (which
 * Excel stores as numbers) come out as "2026-12-29", "21:05" or
 * "2026-12-29 21:05", so every later step works with plain strings, the
 * same as a CSV.
 */

export type Sheet = { readonly name: string; readonly rows: readonly (readonly string[])[] };

type CellKind = "date" | "time" | "datetime" | "elapsed" | "number";

const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeXml(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, ref: string) => {
    if (ref[0] === "#") {
      const code = ref[1] === "x" || ref[1] === "X" ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    return ENTITIES[ref.toLowerCase()] ?? whole;
  });
}

function attributes(tag: string): Record<string, string> {
  return Object.fromEntries(
    [...tag.matchAll(/([\w:]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [
      m[1].replace(/^\w+:/, ""),
      decodeXml(m[2] ?? m[3] ?? ""),
    ]),
  );
}

/** Concatenated <t> text inside an element, skipping phonetic hints. */
function textOf(xml: string): string {
  const withoutPhonetics = xml.replace(/<(?:\w+:)?rPh\b[\s\S]*?<\/(?:\w+:)?rPh>/g, "");
  return [...withoutPhonetics.matchAll(/<(?:\w+:)?t\b[^>]*>([\s\S]*?)<\/(?:\w+:)?t>/g)]
    .map((m) => decodeXml(m[1]))
    .join("");
}

function elements(xml: string, name: string): { attrs: Record<string, string>; body: string }[] {
  const pattern = new RegExp(`<(?:\\w+:)?${name}\\b([^>]*?)(?:/>|>([\\s\\S]*?)</(?:\\w+:)?${name}>)`, "g");
  return [...xml.matchAll(pattern)].map((m) => ({ attrs: attributes(m[1]), body: m[2] ?? "" }));
}

/** What a number format shows: a date, a time, both, or just a number. */
function kindOfFormat(code: string): CellKind {
  const plain = code
    .replace(/"[^"]*"/g, "")
    .replace(/\\./g, "")
    .replace(/\[(?![hms]+\])[^\]]*\]/gi, "");
  if (/\[h+\]/i.test(plain)) return "elapsed";
  const hasDate = /[dy]/i.test(plain);
  const hasTime = /[hs]/i.test(plain) || /AM\/PM/i.test(plain);
  if (hasDate && hasTime) return "datetime";
  if (hasDate) return "date";
  if (hasTime) return "time";
  return "number";
}

const BUILT_IN_KINDS: Readonly<Record<number, CellKind>> = {
  14: "date", 15: "date", 16: "date", 17: "date",
  18: "time", 19: "time", 20: "time", 21: "time", 22: "datetime",
  45: "time", 46: "elapsed", 47: "time",
  27: "date", 28: "date", 29: "date", 30: "date", 31: "date", 34: "date", 35: "date", 36: "date",
  50: "date", 51: "date", 52: "date", 53: "date", 54: "date", 57: "date", 58: "date",
};

/** Cell kind for each style index in the workbook. */
function styleKinds(stylesXml: string): CellKind[] {
  const custom = new Map(
    elements(stylesXml, "numFmt").map(({ attrs }) => [Number(attrs.numFmtId), kindOfFormat(attrs.formatCode ?? "")]),
  );
  const cellXfs = stylesXml.match(/<(?:\w+:)?cellXfs\b[\s\S]*?<\/(?:\w+:)?cellXfs>/)?.[0] ?? "";
  return [...cellXfs.matchAll(/<(?:\w+:)?xf\b([^>]*)>?/g)].map((m) => {
    const id = Number(attributes(m[1]).numFmtId ?? 0);
    return custom.get(id) ?? BUILT_IN_KINDS[id] ?? "number";
  });
}

const pad = (n: number) => String(n).padStart(2, "0");

function serialToText(serial: number, kind: CellKind, date1904: boolean): string {
  if (kind === "elapsed") {
    const minutes = Math.round(serial * 1440);
    return `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`;
  }
  const epoch = date1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, 30);
  const when = new Date(epoch + Math.round(serial * 86_400) * 1000);
  const date = `${when.getUTCFullYear()}-${pad(when.getUTCMonth() + 1)}-${pad(when.getUTCDate())}`;
  const time = `${pad(when.getUTCHours())}:${pad(when.getUTCMinutes())}`;
  if (kind === "time") return time;
  if (kind === "datetime") return serial < 1 ? time : `${date} ${time}`;
  return date;
}

function numberText(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 1e6) / 1e6);
}

function columnIndex(ref: string | undefined): number | null {
  const letters = ref?.match(/^[A-Z]+/i)?.[0];
  if (!letters) return null;
  return [...letters.toUpperCase()].reduce((acc, ch) => acc * 26 + ch.charCodeAt(0) - 64, 0) - 1;
}

function readSheetRows(
  xml: string,
  shared: readonly string[],
  kinds: readonly CellKind[],
  date1904: boolean,
): string[][] {
  const sheetData = xml.match(/<(?:\w+:)?sheetData\b[\s\S]*?(?:<\/(?:\w+:)?sheetData>|\/>)/)?.[0] ?? "";
  const rows: string[][] = [];

  for (const row of elements(sheetData, "row")) {
    const rowNumber = Number(row.attrs.r) || rows.length + 1;
    if (rowNumber > 5000) break;
    const cells: string[] = [];
    for (const cell of elements(row.body, "c")) {
      const index = columnIndex(cell.attrs.r) ?? cells.length;
      if (index > 60) continue;
      const raw = cell.body.match(/<(?:\w+:)?v\b[^>]*>([\s\S]*?)<\/(?:\w+:)?v>/)?.[1];
      const value = raw === undefined ? undefined : decodeXml(raw);
      const type = cell.attrs.t ?? "n";

      const text =
        type === "s" ? shared[Number(value)] ?? ""
        : type === "inlineStr" ? textOf(cell.body)
        : type === "b" ? (value === "1" ? "TRUE" : "FALSE")
        : type === "e" ? ""
        : type === "str" || type === "d" ? value ?? ""
        : value === undefined || value === "" ? ""
        : (() => {
            const num = Number(value);
            if (!Number.isFinite(num)) return value;
            const kind = kinds[Number(cell.attrs.s ?? 0)] ?? "number";
            return kind === "number" ? numberText(num) : serialToText(num, kind, date1904);
          })();

      while (cells.length < index) cells.push("");
      cells[index] = text.trim();
    }
    while (rows.length < rowNumber - 1) rows.push([]);
    rows[rowNumber - 1] = cells;
  }
  return rows;
}

function resolveTarget(target: string): string {
  const path = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
  return path.split("/").reduce<string[]>((acc, part) => (part === ".." ? acc.slice(0, -1) : [...acc, part]), []).join("/");
}

/** Every worksheet in the workbook, in tab order. */
export async function readXlsx(buffer: ArrayBuffer): Promise<Sheet[]> {
  const files = await readZip(
    buffer,
    (name) => (name.startsWith("xl/") && name.endsWith(".xml")) || name === "xl/_rels/workbook.xml.rels",
  );
  const text = (name: string) => {
    const bytes = files.get(name);
    return bytes ? new TextDecoder().decode(bytes) : "";
  };

  const workbook = text("xl/workbook.xml");
  if (!workbook) throw new SpreadsheetError("This file isn't an Excel workbook (.xlsx).");

  const date1904 = /date1904\s*=\s*["'](1|true)["']/i.test(workbook);
  const targets = new Map(
    elements(text("xl/_rels/workbook.xml.rels"), "Relationship").map(({ attrs }) => [attrs.Id, resolveTarget(attrs.Target ?? "")]),
  );
  const shared = elements(text("xl/sharedStrings.xml"), "si").map(({ body }) => textOf(body));
  const kinds = styleKinds(text("xl/styles.xml"));

  return elements(workbook, "sheet")
    .map(({ attrs }) => ({ name: attrs.name ?? "Sheet", path: targets.get(attrs.id ?? "") ?? "" }))
    .filter((sheet) => files.has(sheet.path))
    .map((sheet) => ({ name: sheet.name, rows: readSheetRows(text(sheet.path), shared, kinds, date1904) }));
}

import type { Sheet } from "./xlsx";

/** The separator used most in the first line: comma, semicolon or tab. */
function separatorOf(text: string): string {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const counts = [",", ";", "\t"].map((sep) => ({ sep, count: firstLine.split(sep).length }));
  return counts.reduce((best, c) => (c.count > best.count ? c : best)).sep;
}

/** A CSV (or tab-separated) file as one sheet of text cells, quotes handled. */
export function readCsv(input: string, name = "CSV"): Sheet {
  const text = input.replace(/^﻿/, "");
  const sep = separatorOf(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length && rows.length < 5000; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"' && cell.trim() === "") {
      quoted = true;
      cell = "";
    } else if (ch === sep) {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      rows.push([...row, cell.trim()]);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length > 0) rows.push([...row, cell.trim()]);
  return { name, rows };
}

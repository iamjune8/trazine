import { readCsv } from "./csv";
import { readXlsx, type Sheet } from "./xlsx";
import { SpreadsheetError } from "./zip";

const MAX_BYTES = 5 * 1024 * 1024;

/** An uploaded .xlsx or .csv file as sheets of text cells. Runs in the browser. */
export async function readSpreadsheet(file: File): Promise<Sheet[]> {
  if (file.size > MAX_BYTES) throw new SpreadsheetError("That file is over 5 MB. Upload just the seats sheet.");

  const buffer = await file.arrayBuffer();
  const head = new Uint8Array(buffer.slice(0, 4));
  const isZip = head[0] === 0x50 && head[1] === 0x4b;
  const isOldExcel = head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0;

  if (isOldExcel) {
    throw new SpreadsheetError(
      "This is the old .xls format. In Excel choose File → Save As → Excel Workbook (.xlsx), then upload that.",
    );
  }
  if (isZip) return readXlsx(buffer);
  if (/\.(csv|tsv|txt)$/i.test(file.name)) return [readCsv(new TextDecoder().decode(buffer), file.name)];
  throw new SpreadsheetError("Upload an Excel workbook (.xlsx) or a CSV file.");
}

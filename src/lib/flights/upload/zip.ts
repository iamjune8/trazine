/**
 * Just enough of the ZIP format to open an .xlsx file (which is a ZIP of
 * XML files) in the browser, with no extra package: it reads the central
 * directory and inflates entries with the built-in DecompressionStream.
 */

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const LOCAL_SIGNATURE = 0x04034b50;

export class SpreadsheetError extends Error {}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([new Uint8Array(data)]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function findEndOfDirectory(view: DataView): number {
  const earliest = Math.max(0, view.byteLength - 65_557);
  for (let i = view.byteLength - 22; i >= earliest; i -= 1) {
    if (view.getUint32(i, true) === EOCD_SIGNATURE) return i;
  }
  throw new SpreadsheetError("This file isn't a readable Excel workbook.");
}

/** The files inside the ZIP whose names pass `wanted`, as bytes. */
export async function readZip(
  buffer: ArrayBuffer,
  wanted: (name: string) => boolean,
): Promise<Map<string, Uint8Array>> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const eocd = findEndOfDirectory(view);
  const count = view.getUint16(eocd + 10, true);
  const decoder = new TextDecoder();

  const entries: { name: string; method: number; size: number; offset: number; flags: number }[] = [];
  let at = view.getUint32(eocd + 16, true);
  for (let i = 0; i < count; i += 1) {
    if (view.getUint32(at, true) !== CENTRAL_SIGNATURE) {
      throw new SpreadsheetError("This Excel file looks damaged. Open it in Excel and save it again.");
    }
    const nameLength = view.getUint16(at + 28, true);
    entries.push({
      flags: view.getUint16(at + 8, true),
      method: view.getUint16(at + 10, true),
      size: view.getUint32(at + 20, true),
      offset: view.getUint32(at + 42, true),
      name: decoder.decode(bytes.subarray(at + 46, at + 46 + nameLength)),
    });
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }

  const files = await Promise.all(
    entries
      .filter((entry) => wanted(entry.name))
      .map(async (entry): Promise<[string, Uint8Array]> => {
        if (entry.flags & 1) {
          throw new SpreadsheetError("This workbook is password-protected. Remove the password and try again.");
        }
        if (view.getUint32(entry.offset, true) !== LOCAL_SIGNATURE) {
          throw new SpreadsheetError("This Excel file looks damaged. Open it in Excel and save it again.");
        }
        const start =
          entry.offset + 30 + view.getUint16(entry.offset + 26, true) + view.getUint16(entry.offset + 28, true);
        const raw = bytes.subarray(start, start + entry.size);
        if (entry.method === 0) return [entry.name, raw];
        if (entry.method === 8) return [entry.name, await inflateRaw(raw)];
        throw new SpreadsheetError("This Excel file uses a format we can't open. Save it again as .xlsx.");
      }),
  );
  return new Map(files);
}

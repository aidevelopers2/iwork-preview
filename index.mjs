// iwork-preview — extract the embedded QuickLook preview PDF from Apple iWork
// files (.pages, .numbers, .key).
//
// Modern iWork documents are zip archives whose internals are proprietary
// protobuf (IWA). But nearly every file saved by Pages, Numbers, or Keynote
// ships with an embedded preview PDF that captures the exact layout of the
// document. This package finds it and hands it to you.
//
// That single trick is the practical way to read iWork files anywhere Apple's
// apps don't run: servers, Windows, CI, the browser.
import { unzipSync } from "fflate";

/** "pages" | "numbers" | "keynote" from a filename, else null. */
export function kindForFilename(name) {
  if (/\.pages$/i.test(name)) return "pages";
  if (/\.numbers$/i.test(name)) return "numbers";
  if (/\.key$/i.test(name)) return "keynote";
  return null;
}

/**
 * Extract the largest embedded preview PDF from an iWork file buffer.
 * Returns a Uint8Array of PDF bytes, or null when the file has no preview
 * (File → Advanced → Include Preview in Document was off, or a very old
 * pre-2013 iWork format that isn't a zip).
 */
export function extractPreviewPdf(fileBuf) {
  let entries;
  try {
    entries = unzipSync(fileBuf, {
      filter: (f) => /\.pdf$/i.test(f.name) && f.originalSize < 80 * 1024 * 1024,
    });
  } catch {
    return null; // not a zip
  }
  const pdfs = Object.entries(entries).filter(
    ([n]) => /preview|quicklook/i.test(n) || /\.pdf$/i.test(n),
  );
  if (!pdfs.length) return null;
  pdfs.sort((a, b) => b[1].length - a[1].length);
  return pdfs[0][1];
}

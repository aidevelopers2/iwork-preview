import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extractPreviewPdf, kindForFilename } from "../index.mjs";

test("kind detection", () => {
  assert.equal(kindForFilename("report.pages"), "pages");
  assert.equal(kindForFilename("Budget.NUMBERS"), "numbers");
  assert.equal(kindForFilename("deck.key"), "keynote");
  assert.equal(kindForFilename("file.docx"), null);
});

test("extracts preview PDF from a .pages fixture", () => {
  const pdf = extractPreviewPdf(readFileSync("test/fixtures/sample.pages"));
  assert.ok(pdf && pdf.length > 100, "got PDF bytes");
  assert.equal(String.fromCharCode(...pdf.slice(0, 5)), "%PDF-");
});

test("extracts preview PDF from a .numbers fixture", () => {
  const pdf = extractPreviewPdf(readFileSync("test/fixtures/sample.numbers"));
  assert.ok(pdf && pdf.length > 100);
  assert.equal(String.fromCharCode(...pdf.slice(0, 5)), "%PDF-");
});

test("returns null for a non-zip buffer", () => {
  assert.equal(extractPreviewPdf(new Uint8Array([1, 2, 3, 4])), null);
});

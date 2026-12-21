import test from "node:test";
import assert from "node:assert/strict";
import {
  countWords,
  createDocumentId,
  createDocumentRecord,
  normalizeTitle,
  sortDocuments,
  createWorkspaceBackup,
  parseWorkspaceBackup,
} from "./store.js";

test("normalizes titles and provides a safe fallback", () => {
  assert.equal(normalizeTitle("  Project   notes  "), "Project notes");
  assert.equal(normalizeTitle(""), "Untitled document");
  assert.equal(normalizeTitle("x".repeat(100)).length, 80);
});

test("creates complete document records with stable timestamps", () => {
  const document = createDocumentRecord({ id: "doc-1", title: "  Plan ", createdAt: 10 });
  assert.equal(document.title, "Plan");
  assert.equal(document.createdAt, 10);
  assert.equal(document.updatedAt, 10);
  assert.equal(document.html, "<p>Start writing your next idea…</p>");
});

test("rejects records without an id", () => {
  assert.throws(() => createDocumentRecord({ title: "Missing id" }), /id is required/);
});

test("counts words without treating empty content as one word", () => {
  assert.equal(countWords(""), 0);
  assert.equal(countWords("<p>Hello, world!</p><p>DocsFlow v2</p>"), 4);
});

test("sorts documents by most recent update without mutating input", () => {
  const input = [{ id: "old", updatedAt: 1 }, { id: "new", updatedAt: 3 }];
  const sorted = sortDocuments(input);
  assert.deepEqual(sorted.map((item) => item.id), ["new", "old"]);
  assert.equal(input[0].id, "old");
});

test("generates non-empty ids from injected values", () => {
  assert.equal(createDocumentId(1000, 0.5), "doc-rs-i");
});


test("workspace backups round-trip versioned document records", () => {
  const input = [createDocumentRecord({ id: "doc-1", title: "Plan", html: "<p>hello</p>", createdAt: 10 })];
  const backup = createWorkspaceBackup(input, "2026-12-21T00:00:00.000Z");
  const restored = parseWorkspaceBackup(JSON.stringify(backup));
  assert.equal(restored.format, "docsflow-backup");
  assert.equal(restored.version, 1);
  assert.equal(restored.documents[0].id, "doc-1");
  assert.equal(restored.documents[0].html, "<p>hello</p>");
});

test("workspace backup parser rejects malformed, unsupported, and duplicate records", () => {
  assert.throws(() => parseWorkspaceBackup("{"), /valid JSON/);
  assert.throws(() => parseWorkspaceBackup({ format: "other", version: 1, documents: [] }), /supported/);
  assert.throws(() => parseWorkspaceBackup({
    format: "docsflow-backup", version: 1,
    documents: [{ id: "same", html: "<p>a</p>" }, { id: "same", html: "<p>b</p>" }],
  }), /duplicate/);
  assert.throws(() => parseWorkspaceBackup({
    format: "docsflow-backup", version: 1, documents: [{ id: "missing-html" }],
  }), /invalid document/);
});

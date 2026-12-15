export function normalizeTitle(value) {
  const title = String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  return title || "Untitled document";
}

export function createDocumentRecord({
  id,
  title = "Untitled document",
  html = "<p>Start writing your next idea…</p>",
  createdAt = Date.now(),
  updatedAt = createdAt,
}) {
  if (!id) throw new TypeError("A document id is required.");
  return {
    id: String(id),
    title: normalizeTitle(title),
    html: String(html),
    createdAt: Number(createdAt),
    updatedAt: Number(updatedAt),
  };
}

export function countWords(value) {
  const text = String(value ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");
  const words = text.trim().match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu);
  return words?.length ?? 0;
}

export function sortDocuments(documents) {
  return [...documents].sort((a, b) => b.updatedAt - a.updatedAt);
}

export function createDocumentId(now = Date.now(), random = Math.random()) {
  return `doc-${now.toString(36)}-${random.toString(36).slice(2, 9)}`;
}

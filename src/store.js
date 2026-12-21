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


export function createWorkspaceBackup(documents, exportedAt = new Date().toISOString()) {
  if (!Array.isArray(documents) || documents.length > 1000) {
    throw new TypeError("A workspace backup must contain at most 1,000 documents.");
  }
  const ids = new Set();
  const records = documents.map((item) => {
    const record = createDocumentRecord(item);
    if (ids.has(record.id)) throw new TypeError("A workspace backup cannot contain duplicate document ids.");
    ids.add(record.id);
    return record;
  });
  return {
    format: "docsflow-backup",
    version: 1,
    exportedAt: String(exportedAt),
    documents: records,
  };
}

export function parseWorkspaceBackup(input) {
  let payload;
  try {
    payload = typeof input === "string" ? JSON.parse(input) : input;
  } catch {
    throw new TypeError("The backup file is not valid JSON.");
  }
  if (!payload || payload.format !== "docsflow-backup" || payload.version !== 1 ||
      !Array.isArray(payload.documents) || payload.documents.length > 1000) {
    throw new TypeError("This is not a supported DocsFlow workspace backup.");
  }
  if (payload.documents.some((item) => !item || typeof item !== "object" ||
      typeof item.id !== "string" || !item.id.trim() || typeof item.html !== "string")) {
    throw new TypeError("The backup contains an invalid document record.");
  }
  return createWorkspaceBackup(payload.documents, payload.exportedAt);
}

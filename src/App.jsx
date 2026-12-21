import { useEffect, useMemo, useRef, useState } from "react";
import {
  countWords,
  createDocumentId,
  createDocumentRecord,
  normalizeTitle,
  sortDocuments,
  createWorkspaceBackup,
  parseWorkspaceBackup,
} from "./store.js";
import { htmlToText, sanitizeHtml } from "./sanitize.js";

const STORAGE_KEY = "docsflow.documents.v1";
const THEME_KEY = "docsflow.theme.v1";

function loadDocuments() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved) && saved.length) {
      return sortDocuments(saved.map((item) => createDocumentRecord(item)));
    }
  } catch {
    // Recover with a clean starter document if local data is malformed.
  }
  return [createDocumentRecord({
    id: createDocumentId(),
    title: "Welcome to DocsFlow",
    html: "<h1>Your ideas, in good order.</h1><p>This is a private, local-first writing space. Create a document, write freely, and your work saves in this browser.</p><p>Use the toolbar for headings, lists, emphasis, and links. Export a document whenever you need a portable copy.</p>",
  })];
}

function formatDate(timestamp) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(timestamp);
}

export default function App() {
  const [initialState] = useState(() => {
    const loaded = loadDocuments();
    return { documents: loaded, activeId: loaded[0]?.id ?? null };
  });
  const [documents, setDocuments] = useState(initialState.documents);
  const [activeId, setActiveId] = useState(initialState.activeId);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "light");
  const [saveState, setSaveState] = useState("Saved locally");
  const [backupState, setBackupState] = useState("");
  const backupRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const editorRef = useRef(null);
  const importRef = useRef(null);
  const activeDocument = documents.find((document) => document.id === activeId) || documents[0];

  const visibleDocuments = useMemo(() => {
    const term = query.trim().toLowerCase();
    const list = sortDocuments(documents);
    if (!term) return list;
    return list.filter((document) =>
      document.title.toLowerCase().includes(term) ||
      htmlToText(document.html).toLowerCase().includes(term)
    );
  }, [documents, query]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
        setSaveState("Saved locally");
      } catch {
        setSaveState("Storage full — export a backup");
      }
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [documents]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (editorRef.current && activeDocument) {
      editorRef.current.innerHTML = sanitizeHtml(activeDocument.html);
    }
  // Rehydrate the editor only when switching documents; input events own in-document edits.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  function updateActive(patch) {
    setDocuments((current) => current.map((document) =>
      document.id === activeId
        ? { ...document, ...patch, updatedAt: Date.now() }
        : document
    ));
    setSaveState("Saving…");
  }

  function createDocument() {
    const document = createDocumentRecord({
      id: createDocumentId(),
      title: "Untitled document",
    });
    setDocuments((current) => [document, ...current]);
    setActiveId(document.id);
    setQuery("");
    setSidebarOpen(false);
  }

  function renameDocument(document) {
    const nextTitle = window.prompt("Rename document", document.title);
    if (nextTitle === null) return;
    const title = normalizeTitle(nextTitle);
    setDocuments((current) => current.map((item) =>
      item.id === document.id ? { ...item, title, updatedAt: Date.now() } : item
    ));
  }

  function deleteDocument(document) {
    if (!window.confirm(`Delete “${document.title}”? This cannot be undone.`)) return;
    const remaining = documents.filter((item) => item.id !== document.id);
    if (!remaining.length) {
      const replacement = createDocumentRecord({ id: createDocumentId(), title: "Untitled document" });
      setDocuments([replacement]);
      setActiveId(replacement.id);
    } else {
      setDocuments(remaining);
      if (activeId === document.id) setActiveId(sortDocuments(remaining)[0].id);
    }
  }

  function runCommand(command, value) {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    if (editorRef.current) updateActive({ html: sanitizeHtml(editorRef.current.innerHTML) });
  }

  function addLink() {
    const value = window.prompt("Paste a link (https://…)");
    if (!value) return;
    try {
      const url = new URL(value);
      if (!["http:", "https:", "mailto:"].includes(url.protocol)) return;
      runCommand("createLink", url.href);
    } catch {
      window.alert("Enter a valid web or email link.");
    }
  }

  function exportDocument() {
    if (!activeDocument) return;
    const safeHtml = sanitizeHtml(editorRef.current?.innerHTML || activeDocument.html);
    const content = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${activeDocument.title.replace(/[&<>"]/g, "")}</title><body>${safeHtml}</body></html>`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/html;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${activeDocument.title.replace(/[^a-z0-9-_ ]/gi, "").trim() || "document"}.html`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function exportWorkspace() {
    try {
      const backup = createWorkspaceBackup(documents.map((item) => ({
        ...item,
        html: sanitizeHtml(item.html),
      })));
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `docsflow-workspace-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      setBackupState("Workspace backup exported");
    } catch (error) {
      setBackupState(error.message || "Could not export workspace backup");
    }
  }

  async function importWorkspace(file) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setBackupState("Backup exceeds the 10 MB import limit");
      return;
    }
    try {
      const backup = parseWorkspaceBackup(await file.text());
      if (!window.confirm(`Restore ${backup.documents.length} documents? This replaces the documents currently stored in this browser.`)) return;
      const restored = backup.documents.map((item) => createDocumentRecord({
        ...item,
        html: sanitizeHtml(item.html),
      }));
      const next = restored.length ? sortDocuments(restored) : [createDocumentRecord({ id: createDocumentId() })];
      setDocuments(next);
      setActiveId(next[0].id);
      setQuery("");
      setSidebarOpen(false);
      setBackupState(`Restored ${next.length} documents`);
    } catch (error) {
      setBackupState(error.message || "Could not restore workspace backup");
    } finally {
      if (backupRef.current) backupRef.current.value = "";
    }
  }

  async function importDocument(file) {
    if (!file) return;
    const html = sanitizeHtml(await file.text());
    const title = normalizeTitle(file.name.replace(/\.html?$/i, ""));
    const document = createDocumentRecord({ id: createDocumentId(), title, html });
    setDocuments((current) => [document, ...current]);
    setActiveId(document.id);
    setSidebarOpen(false);
  }

  function handleEditorKeyDown(event) {
    if (!(event.metaKey || event.ctrlKey)) return;
    const key = event.key.toLowerCase();
    const commands = { b: "bold", i: "italic", u: "underline" };
    if (commands[key]) {
      event.preventDefault();
      runCommand(commands[key]);
    } else if (key === "s") {
      event.preventDefault();
      updateActive({ html: sanitizeHtml(editorRef.current?.innerHTML || "") });
      setSaveState("Saved locally");
    }
  }

  if (!activeDocument) return null;
  const plainText = htmlToText(activeDocument.html);

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle document sidebar">
          <span className="brand-mark">D</span>
          <span>DocsFlow<small>PRIVATE WRITING SPACE</small></span>
        </button>
        <div className="topbar-actions">
          <span className="save-state"><i />{saveState}</span>
          <button className="icon-button" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}>{theme === "light" ? "◐" : "☼"}</button>
          <button className="outline-button" type="button" onClick={() => window.print()}>Print</button>
          <button className="outline-button" type="button" onClick={exportWorkspace}>Backup workspace</button>
          <button className="primary-button" type="button" onClick={exportDocument}>Export HTML</button>
        </div>
      </header>

      <div className={`workspace ${sidebarOpen ? "sidebar-open" : ""}`}>
        <aside className="sidebar">
          <div className="sidebar-heading">
            <div><span className="eyebrow">YOUR WORKSPACE</span><h2>Documents <span>{documents.length}</span></h2></div>
            <button className="new-button" type="button" onClick={createDocument} aria-label="Create document">＋</button>
          </div>
          <label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a document" aria-label="Search documents" /></label>
          <div className="document-list">
            {visibleDocuments.map((document) => (
              <article className={`document-item ${document.id === activeId ? "active" : ""}`} key={document.id}>
                <button className="document-select" type="button" onClick={() => { setActiveId(document.id); setSidebarOpen(false); }}>
                  <span className="doc-icon">▤</span><span><strong>{document.title}</strong><small>{formatDate(document.updatedAt)}</small></span>
                </button>
                <div className="document-actions">
                  <button type="button" aria-label={`Rename ${document.title}`} onClick={() => renameDocument(document)}>⋯</button>
                  <button type="button" aria-label={`Delete ${document.title}`} onClick={() => deleteDocument(document)}>×</button>
                </div>
              </article>
            ))}
            {!visibleDocuments.length && <p className="empty-search">No matching documents.</p>}
          </div>
          <div className="sidebar-footer"><span className="local-indicator" /> Stored only in this browser</div>
        </aside>

        <main className="editor-area">
          <div className="document-header">
            <div className="breadcrumb">WORKSPACE <span>/</span> DOCUMENT</div>
            <input className="document-title" value={activeDocument.title} maxLength={80} onChange={(event) => updateActive({ title: normalizeTitle(event.target.value) })} aria-label="Document title" />
            <div className="document-meta">{countWords(plainText)} words <span>·</span> Edited {formatDate(activeDocument.updatedAt)}</div>
          </div>

          <div className="toolbar" role="toolbar" aria-label="Text formatting">
            <button type="button" onClick={() => runCommand("bold")} aria-label="Bold"><b>B</b></button>
            <button type="button" onClick={() => runCommand("italic")} aria-label="Italic"><i>I</i></button>
            <button type="button" onClick={() => runCommand("underline")} aria-label="Underline"><u>U</u></button>
            <span className="toolbar-divider" />
            <button type="button" onClick={() => runCommand("formatBlock", "h1")} aria-label="Heading 1">H1</button>
            <button type="button" onClick={() => runCommand("formatBlock", "h2")} aria-label="Heading 2">H2</button>
            <button type="button" onClick={() => runCommand("insertUnorderedList")} aria-label="Bulleted list">• List</button>
            <button type="button" onClick={() => runCommand("insertOrderedList")} aria-label="Numbered list">1. List</button>
            <button type="button" onClick={() => runCommand("formatBlock", "blockquote")} aria-label="Quote">❝</button>
            <button type="button" onClick={addLink} aria-label="Insert link">↗ Link</button>
            <span className="toolbar-hint">⌘/Ctrl + B · I · U</span>
          </div>

          <section className="paper-wrap">
            <article
              ref={editorRef}
              className="paper"
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-label="Document editor"
              aria-multiline="true"
              spellCheck="true"
              onInput={(event) => updateActive({ html: sanitizeHtml(event.currentTarget.innerHTML) })}
              onKeyDown={handleEditorKeyDown}
              onBlur={(event) => updateActive({ html: sanitizeHtml(event.currentTarget.innerHTML) })}
              data-placeholder="Start writing…"
            />
          </section>

          <footer className="editor-footer">
            <span>LOCAL-FIRST · NO ACCOUNT REQUIRED</span>
            <span>{activeDocument.html.length.toLocaleString()} characters</span>
            <span className="backup-state" role="status" aria-live="polite">{backupState}</span>
            <button type="button" onClick={() => backupRef.current?.click()}>Restore backup</button>
            <input ref={backupRef} type="file" accept=".json,application/json" hidden onChange={(event) => { importWorkspace(event.target.files?.[0]); }} />
            <input ref={importRef} type="file" accept=".html,.htm,text/html" hidden onChange={(event) => { importDocument(event.target.files?.[0]); event.target.value = ""; }} />
          </footer>
        </main>
      </div>
    </div>
  );
}

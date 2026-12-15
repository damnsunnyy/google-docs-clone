# DocsFlow

[![DocsFlow CI](https://github.com/damnsunnyy/google-docs-clone/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/damnsunnyy/google-docs-clone/actions/workflows/ci.yml) ![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)

**A private, local-first writing workspace.**  
**Live demo:** [damnsunnyy.github.io/google-docs-clone](https://damnsunnyy.github.io/google-docs-clone/) DocsFlow is a browser-based rich-text editor prototype with document management, automatic local saving, search, import, and export. It is designed to work without an account or a hosted backend.

> **Current scope:** documents are stored in the current browser's local storage. This repository does not currently implement server authentication, MongoDB persistence, cloud sharing, or multi-user real-time collaboration. Those capabilities should only be described as complete after their backend is implemented and tested.

## Features

- Create, rename, search, and delete documents
- Rich-text formatting: bold, italic, underline, headings, lists, quotes, and links
- Automatic local saving with a visible save status
- Word count and last-edited metadata
- Import sanitized HTML and export portable HTML files
- Print-friendly document layout
- Light and dark themes
- Keyboard shortcuts for common formatting and saving
- Responsive document sidebar and accessible control labels
- No analytics or remote document uploads

## Run locally

Requirements: Node.js 22 or newer.

```bash
git clone https://github.com/damnsunnyy/google-docs-clone.git
cd google-docs-clone
npm install
npm test
npm run lint
npm run dev
```

Vite prints the local development URL in the terminal. Create a production bundle with:

```bash
npm run build
npm run preview
```

## Data and privacy

- Documents are saved under the `docsflow.documents.v1` local-storage key.
- Theme preference is stored separately under `docsflow.theme.v1`.
- Data is scoped to the browser profile and origin; clearing site data can delete documents.
- Export important work regularly. Local storage is not a backup or a sync service.
- Imported HTML is reduced to a small formatting allowlist before it is saved.

## Project structure

```text
src/
  App.jsx          Editor, document list, toolbar, and local persistence
  main.jsx         React entry point
  sanitize.js      Imported/editor HTML sanitization
  store.js         Pure document metadata utilities
  store.test.js    Node built-in unit tests
  styles.css       Responsive editor and theme styles
```

## Quality checks

GitHub Actions runs on pull requests and deploys the validated build to GitHub Pages from `main`. The demo stores content only in the visitor's browser. GitHub Actions runs:

1. `npm test` — document metadata and word-count tests
2. `npm run lint` — ESLint and React hooks checks
3. `npm run build` — production Vite build

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) before changing document storage or import/export behaviour.

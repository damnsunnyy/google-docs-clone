# Contributing to DocsFlow

DocsFlow is currently a local-first browser editor prototype. Documents stay in the current browser's local storage; there is no hosted sync or multi-user collaboration service in this repository yet.

## Local development

```bash
npm install
npm test
npm run lint
npm run dev
npm run build
```

## Engineering guidelines

- Sanitize imported and edited HTML before storing or exporting it.
- Do not add analytics, remote document transmission, or account tracking without an explicit privacy review.
- Keep document persistence isolated behind small store utilities.
- Add unit tests for title normalization, document metadata, word counting, and sorting.
- Keep keyboard navigation, focus indicators, and reduced-motion behaviour accessible.

## Pull requests

Describe the user-facing change, the data-handling impact, and the tests/build checks performed.

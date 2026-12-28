# PDFModes

Private, browser-only PDF reader built with Next.js, TypeScript, Tailwind CSS,
Lucide, and PDF.js. No API, authentication, database, or document upload service.

## Development

Node 22.13+ (or 24) is required.

```bash
npm ci
npm run dev
```

Open http://localhost:3000, choose a PDF, drag and drop, or use the built-in
three-page sample.

```bash
npm run typecheck
npm run build
```

The postinstall script copies the pinned PDF.js worker, font, CMap, ICC and
WASM assets into public/pdfjs. All assets are same-origin. PDF bytes are read
using File.arrayBuffer and passed directly to the PDF.js worker. The application
stores only preferences and the last page per PDF fingerprint in localStorage;
it does not store or transmit documents. Reopening the same PDF resumes reading.

Dark modes tone-map the rendered original page. Embedded raster image regions
are restored where PDF.js records their coordinates; nearly full-page scanned
images are recolored for readability. Color quality can vary with PDF structure.
Disable Preserve images to recolor the entire page; use Original for exact
document colors. Search uses text already embedded in the PDF (not OCR).
Password-protected files can be unlocked locally.

## Deployment (Vercel)

Import this repository into Vercel, select the Next.js preset using Node 22.x,
install with npm ci, and build with npm run build. The app is static-exported;
no secrets, DB or server functions are needed. No AWS.

## Keyboard

Ctrl/Cmd+F opens PDF search; Enter/Shift+Enter moves through matches.
Left/Right or Page Up/Down navigates pages. Escape closes search or appearance.

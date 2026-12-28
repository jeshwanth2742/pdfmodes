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

## Cloudflare Pages (free .pages.dev deployment)

PDFModes is already a static-export Next.js app. The existing
`next.config.ts` has `output: "export"` and `images.unoptimized: true`.
There are no API routes, server actions, middleware, authentication,
database, or runtime server requirements. Leave the Vercel project intact.

### Dashboard deployment

1. Open Cloudflare Dashboard > Workers & Pages > Create application.
2. Choose **Pages** (the link to continue to Pages may appear below the
   Workers options), then import an existing Git repository.
3. Select `jeshwanth2742/pdfmodes`, choose project name `pdfmodes` if available,
   and select `cloudflare-pages` as the production branch.
4. Use the settings below:

| Setting | Value |
| --- | --- |
| Framework preset | Next.js (Static HTML Export) |
| Build command | npm run build:pages |
| Build output directory | out |
| Root directory | Repository root (leave blank) |
| Node.js | 24.24.0 |
| Build variable | NODE_VERSION=24.24.0 |
| Application secrets/environment variables | None |

5. Use the free plan and select Save and Deploy. Cloudflare assigns a
   `*.pages.dev` project domain when deployed. Verify the deployment details
   show the expected branch commit.
6. Open the production Pages URL and try a sample PDF, upload a local file,
   change reading modes, search, zoom, and navigate pages.

Do **not** use the Workers/OpenNext build preset, `opennextjs-cloudflare build`,
`wrangler deploy`, or a Worker entrypoint. OpenNext expects server output;
static export intentionally produces `out/` rather than a standalone Node.js
server (and the standalone server's pages-manifest). There is no reason to
remove static export or migrate this app to Workers.

### Local verification

```bash
npm ci
npm run build:pages
python -m http.server 3000 --bind 127.0.0.1 --directory out
```

The Pages build copies the same-origin PDF.js assets, runs Next.js,
and verifies the exported HTML, JS/CSS chunks, worker, CMaps, fonts,
WASM, ICC profiles and free-plan file limits. No application logic changes.
The existing `npm run build` remains the Vercel build.

Never commit `.env*` or `.dev.vars*`. PDFModes requires no application
credentials on either host.

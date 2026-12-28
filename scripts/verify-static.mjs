import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import assert from "node:assert/strict";

const out = "out";
const required = ["index.html", "404.html", "icon.svg", "pdfjs/pdf.worker.min.mjs"];
for (const name of required) {
  assert(statSync(join(out, name)).size > 0, `Missing static asset: ${name}`);
}
for (const dir of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
  assert(readdirSync(join(out, "pdfjs", dir)).length > 0, `Empty PDF.js directory: ${dir}`);
}
const html = readFileSync(join(out, "index.html"), "utf8");
assert(html.includes("PDFModes") && html.includes("Read PDFs in"), "Missing rendered homepage or SEO content.");
assert(!existsSync(join(out, "_worker.js")), "Unexpected Workers bundle in the Pages output.");
const files = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else files.push(file);
  }
}
walk(out);
for (const file of files) {
  const name = relative(out, file);
  assert(!/(^|\/)(\.env[^/]*|\.dev\.vars[^/]*)$/.test(name), `Secret file exported: ${name}`);
  assert(statSync(file).size <= 25 * 1024 * 1024, `Pages asset exceeds 25 MiB: ${name}`);
}
assert(files.length <= 20000, "Pages static file count exceeds the free plan limit.");
const htmlAssets = [...html.matchAll(/(?:src|href)="(\/_next\/[^"?#]+|\/icon\.svg)"/g)].map(m => m[1]);
assert(htmlAssets.length > 0, "Missing Next.js static chunks.");
for (const url of new Set(htmlAssets)) {
  assert(existsSync(join(out, url.slice(1))), `Missing HTML-referenced asset: ${url}`);
}
console.log(`Static Pages build verified: ${files.length} files; homepage, 404, PDF.js worker, fonts, WASM, and static chunks present.`);

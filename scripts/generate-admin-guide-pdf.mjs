#!/usr/bin/env node
/**
 * Generate the downloadable admin guide PDF from the same JSON the
 * /admin/panduan page renders.
 *
 *   node scripts/generate-admin-guide-pdf.mjs
 *
 * Source : src/content/admin-guide.json + public/brand/talenta-group/emblem-dark.svg
 * Output : public/docs/panduan-admin-sigma-talenta.pdf
 *
 * Uses a local headless Chrome/Chromium (dev tool only — the generated PDF is
 * committed as a static asset, so deploys do not need Chrome). Set CHROME_BIN
 * to override the browser binary.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_PATH = path.join(
  root,
  "public/docs/panduan-admin-sigma-talenta.pdf",
);
const GUIDE_PATH = path.join(root, "src/content/admin-guide.json");
const EMBLEM_PATH = path.join(
  root,
  "public/brand/talenta-group/emblem-dark.svg",
);

const esc = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const guide = JSON.parse(await readFile(GUIDE_PATH, "utf8"));
const emblemRaw = await readFile(EMBLEM_PATH, "utf8");
const emblem = emblemRaw
  .replace(/\swidth="[^"]*"/, "")
  .replace(/\sheight="[^"]*"/, "")
  .replace(/\szoomAndPan="[^"]*"/, "");

const TONE_LABEL = { tip: "Tips", important: "Penting", warning: "Perhatian" };

function renderSteps(steps) {
  return `<ol class="steps">${steps
    .map(
      (step) =>
        `<li><span class="num">${steps.indexOf(step) + 1}</span><div><p class="step-title">${esc(step.title)}</p><p class="step-text">${esc(step.text)}</p></div></li>`,
    )
    .join("")}</ol>`;
}

function renderBullets(bullets) {
  return `<ul class="bullets">${bullets
    .map(
      (b) =>
        `<li><strong>${esc(b.label)}</strong> — ${esc(b.text)}</li>`,
    )
    .join("")}</ul>`;
}

function renderFlows(flows) {
  return `<div class="flows">${flows
    .map(
      (flow) =>
        `<div class="flow"><p class="flow-name">${esc(flow.name)}</p><div class="flow-steps">${flow.steps
          .map(
            (step, i) =>
              `<span class="flow-step"><span class="flow-num">${i + 1}</span>${esc(step)}</span>${
                i < flow.steps.length - 1 ? '<span class="flow-arrow">→</span>' : ""
              }`,
          )
          .join("")}</div></div>`,
    )
    .join("")}</div>`;
}

function renderImpact(impact) {
  return `<table class="impact"><thead><tr><th>Aksi / perubahan</th><th>Dampak &amp; akibat</th></tr></thead><tbody>${impact
    .map(
      (row) =>
        `<tr><th scope="row">${esc(row.action)}${row.note ? `<span class="note">${esc(row.note)}</span>` : ""}</th><td>${esc(row.result)}</td></tr>`,
    )
    .join("")}</tbody></table>`;
}

function renderCallouts(callouts) {
  return callouts
    .map(
      (c) =>
        `<div class="callout callout-${c.tone}"><p class="callout-label">${TONE_LABEL[c.tone] ?? c.tone}</p><p class="callout-title">${esc(c.title)}</p><p class="callout-text">${esc(c.text)}</p></div>`,
    )
    .join("");
}

function renderFaqs(faqs) {
  return `<div class="faqs">${faqs
    .map(
      (faq) =>
        `<div class="faq"><p class="faq-q">${esc(faq.q)}</p><p class="faq-a">${esc(faq.a)}</p></div>`,
    )
    .join("")}</div>`;
}

function renderSection(section, index) {
  const parts = [];
  if (section.paragraphs?.length) {
    parts.push(section.paragraphs.map((p) => `<p>${esc(p)}</p>`).join(""));
  }
  if (section.steps?.length) parts.push(renderSteps(section.steps));
  if (section.bullets?.length) parts.push(renderBullets(section.bullets));
  if (section.flows?.length) parts.push(renderFlows(section.flows));
  if (section.impact?.length) parts.push(renderImpact(section.impact));
  if (section.callouts?.length) parts.push(renderCallouts(section.callouts));
  if (section.faqs?.length) parts.push(renderFaqs(section.faqs));

  return `<section class="section" id="${esc(section.id)}">
  <div class="section-head">
    <span class="section-num">${String(index + 1).padStart(2, "0")}</span>
    <div class="section-titles">
      <h2>${esc(section.title)}${
        section.badge ? `<span class="pill">${esc(section.badge)}</span>` : ""
      }</h2>
      ${
        section.path
          ? `<p class="section-path"><code>${esc(section.path)}</code></p>`
          : ""
      }
      <p class="section-summary">${esc(section.summary)}</p>
    </div>
  </div>
  <div class="section-body">${parts.join("\n")}</div>
</section>`;
}

const tocLabel = (title, shortTitle) =>
  shortTitle ?? title.split(" — ")[0];

const toc = guide.sections
  .map(
    (s, i) =>
      `<li><span class="toc-num">${String(i + 1).padStart(2, "0")}</span><span class="toc-title">${esc(tocLabel(s.title, s.shortTitle))}</span></li>`,
  )
  .join("");

const sections = guide.sections.map(renderSection).join("\n");

const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>${esc(guide.title)}</title>
<style>
  /* Every content page gets real page margins; the cover uses its own
     full-bleed page box (named page) with internal padding. */
  @page { size: A4; margin: 18mm 17mm 20mm; }
  @page cover { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: "Helvetica Neue", "Liberation Sans", Arial, sans-serif;
    font-size: 10pt;
    line-height: 1.55;
    color: #14201c;
    background: #ffffff;
  }
  code, .mono { font-family: "DejaVu Sans Mono", "Liberation Mono", monospace; }

  /* Cover */
  .cover {
    page: cover;
    width: 210mm;
    height: 297mm;
    padding: 22mm 20mm 18mm;
    background: #12332c;
    color: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    page-break-after: always;
    break-after: page;
    position: relative;
    overflow: hidden;
  }
  .cover::after {
    content: "";
    position: absolute;
    right: -60mm;
    top: -40mm;
    width: 150mm;
    height: 150mm;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(88, 199, 158, 0.22), rgba(88, 199, 158, 0) 65%);
  }
  .cover-top { position: relative; z-index: 1; }
  .cover-emblem { width: 46mm; margin-bottom: 16mm; }
  .cover-emblem svg { width: 100%; height: auto; display: block; }
  .cover-eyebrow {
    font-size: 8.5pt;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: #9fd8c0;
    font-weight: 700;
    margin: 0 0 6mm;
  }
  .cover h1 {
    font-size: 31pt;
    line-height: 1.12;
    font-weight: 700;
    letter-spacing: -0.01em;
    margin: 0 0 7mm;
    max-width: 150mm;
  }
  .cover-intro {
    font-size: 10.5pt;
    line-height: 1.7;
    color: rgba(255, 255, 255, 0.82);
    max-width: 148mm;
    margin: 0 0 10mm;
  }
  .cover-rule { width: 24mm; height: 1.2mm; background: #58c79e; margin-bottom: 8mm; }
  .cover-pills { display: flex; flex-wrap: wrap; gap: 2.5mm; }
  .cover-pill {
    border: 0.3mm solid rgba(255, 255, 255, 0.28);
    border-radius: 99mm;
    padding: 1.4mm 4mm;
    font-size: 8pt;
    color: rgba(255, 255, 255, 0.9);
  }
  .cover-bottom {
    position: relative;
    z-index: 1;
    border-top: 0.3mm solid rgba(255, 255, 255, 0.18);
    padding-top: 5mm;
    display: flex;
    justify-content: space-between;
    gap: 6mm;
    font-size: 8pt;
    color: rgba(255, 255, 255, 0.7);
  }

  /* Document body — page margins come from @page so every page (including
     continuation pages) keeps the same gutter. */
  .doc { padding: 0; }

  .toc {
    border: 0.3mm solid #dcd6ca;
    border-radius: 3mm;
    padding: 6mm 7mm;
    background: #fbfaf7;
    break-inside: avoid;
  }
  .toc h2 {
    font-size: 8.5pt;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #0f6b52;
    margin: 0 0 4mm;
  }
  .toc ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.4mm 8mm;
  }
  .toc li { display: flex; gap: 2.5mm; font-size: 9pt; color: #2b3445; }
  .toc-num { color: #0f6b52; font-size: 8pt; min-width: 6mm; }

  .toc { margin-bottom: 9mm; }
  .section { margin-top: 10mm; }
  .section + .section { margin-top: 11mm; }
  .section-head {
    display: flex;
    gap: 3.5mm;
    align-items: flex-start;
    border-bottom: 0.35mm solid #e4dfd4;
    padding-bottom: 3mm;
    margin-bottom: 4mm;
    break-after: avoid;
  }
  .section-num {
    font-size: 9pt;
    font-weight: 700;
    color: #0f6b52;
    border: 0.3mm solid #b9d8cc;
    background: #e6f0ea;
    border-radius: 2mm;
    padding: 1mm 2mm;
    min-width: 9mm;
    text-align: center;
  }
  .section-titles { min-width: 0; }
  .section h2 {
    font-size: 14.5pt;
    line-height: 1.25;
    color: #12332c;
    margin: 0;
    font-weight: 700;
  }
  .pill {
    display: inline-block;
    font-size: 7pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #7a4a00;
    background: #fdf1d8;
    border: 0.3mm solid #e9c97e;
    border-radius: 99mm;
    padding: 0.6mm 2.2mm;
    margin-left: 2.5mm;
    vertical-align: middle;
  }
  .section-path { margin: 1.6mm 0 0; }
  .section-path code {
    font-size: 7.8pt;
    color: #4b5565;
    background: #f1f0ec;
    border-radius: 1.2mm;
    padding: 0.5mm 1.6mm;
  }
  .section-summary { margin: 1.8mm 0 0; font-size: 9.6pt; color: #4a5568; }
  .section-body > * + * { margin-top: 4mm; }
  .section-body p { margin: 0; font-size: 9.8pt; line-height: 1.65; color: #28313f; }

  /* Steps */
  .steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 3mm; }
  .steps li { display: flex; gap: 3mm; break-inside: avoid; }
  .num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 6mm;
    height: 6mm;
    border-radius: 50%;
    background: #e6f0ea;
    color: #0f6b52;
    font-size: 7.5pt;
    font-weight: 700;
    flex: none;
  }
  .step-title { font-weight: 700; color: #14201c; margin: 0; font-size: 9.8pt; }
  .step-text { margin: 0.8mm 0 0; font-size: 9.5pt; color: #3a4454; }

  /* Bullets */
  .bullets { list-style: none; margin: 0; padding: 0; display: grid; gap: 2.2mm; }
  .bullets li { position: relative; padding-left: 5mm; font-size: 9.6pt; line-height: 1.6; color: #2f3947; break-inside: avoid; }
  .bullets li::before {
    content: "";
    position: absolute;
    left: 1mm;
    top: 2.2mm;
    width: 1.6mm;
    height: 1.6mm;
    border-radius: 50%;
    background: #0f6b52;
  }
  .bullets strong { color: #12332c; }

  /* Flows */
  .flows { display: grid; gap: 3mm; }
  .flow { border: 0.3mm solid #e1dcd1; border-radius: 2.4mm; padding: 3.4mm 4mm; background: #fcfbf8; break-inside: avoid; }
  .flow-name { margin: 0 0 2mm; font-weight: 700; font-size: 9.6pt; color: #14201c; }
  .flow-steps { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5mm; }
  .flow-step {
    display: inline-flex;
    align-items: center;
    gap: 1.5mm;
    border: 0.3mm solid #dcd6ca;
    background: #ffffff;
    border-radius: 1.8mm;
    padding: 1.2mm 2.4mm;
    font-size: 8.4pt;
    color: #2b3445;
  }
  .flow-num { font-size: 7.4pt; font-weight: 700; color: #0f6b52; }
  .flow-arrow { color: #a9a191; font-size: 9pt; }

  /* Impact table */
  .impact { width: 100%; border-collapse: collapse; font-size: 9pt; }
  .impact thead { display: table-header-group; }
  .impact th, .impact td { border: 0.3mm solid #ddd7cb; padding: 2.6mm 3mm; text-align: left; vertical-align: top; }
  .impact thead th {
    background: #12332c;
    color: #ffffff;
    font-size: 7.8pt;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    font-weight: 700;
  }
  .impact tbody th { width: 36%; font-weight: 600; color: #12332c; background: #fbfaf7; }
  .impact tbody tr { break-inside: avoid; }
  .impact tbody tr:nth-child(even) td { background: #fcfbf9; }
  .note { display: block; font-weight: 400; font-size: 8pt; color: #6b7280; margin-top: 1mm; }

  /* Callouts */
  .callout {
    border: 0.3mm solid #e1dcd1;
    border-left-width: 1.4mm;
    border-radius: 2.2mm;
    padding: 3.6mm 4.4mm;
    break-inside: avoid;
  }
  .callout-tip { border-left-color: #1f8f6c; background: #f0faf6; }
  .callout-important { border-left-color: #2563eb; background: #eff5ff; }
  .callout-warning { border-left-color: #b45309; background: #fff7ea; }
  .callout-label {
    margin: 0 0 1mm;
    font-size: 7pt;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #6b7280;
  }
  .callout-title { margin: 0; font-weight: 700; font-size: 9.6pt; color: #14201c; }
  .callout-text { margin: 1mm 0 0; font-size: 9.4pt; color: #374151; }

  /* FAQs */
  .faqs { display: grid; gap: 2mm; }
  .faq { padding: 2.6mm 0; border-bottom: 0.3mm solid #e7e2d8; break-inside: avoid; }
  .faq:last-child { border-bottom: 0; }
  .faq-q { margin: 0; font-weight: 700; font-size: 9.6pt; color: #14201c; }
  .faq-a { margin: 1mm 0 0; font-size: 9.4pt; color: #374151; }

  .doc-footer {
    margin-top: 8mm;
    break-inside: avoid;
    border-top: 0.3mm dashed #cfc8b8;
    padding-top: 4mm;
    font-size: 8pt;
    color: #6b7280;
    display: flex;
    justify-content: space-between;
    gap: 6mm;
  }
</style>
</head>
<body>
  <div class="cover">
    <div class="cover-top">
      <div class="cover-emblem">${emblem}</div>
      <p class="cover-eyebrow">Panduan internal · Bahasa Indonesia</p>
      <h1>${esc(guide.title)}</h1>
      <p class="cover-intro">${esc(guide.intro)}</p>
      <div class="cover-rule"></div>
      <div class="cover-pills">
        <span class="cover-pill">Untuk Super Admin &amp; Brand Admin</span>
        <span class="cover-pill">Diperbarui ${esc(guide.updated)}</span>
        <span class="cover-pill">Termasuk alur &amp; dampak perubahan</span>
      </div>
    </div>
    <div class="cover-bottom">
      <span>Sigma Talenta Group · sigma-talenta.com</span>
      <span>Dokumen internal</span>
    </div>
  </div>

  <main class="doc">
    <div class="toc">
      <h2>Isi panduan</h2>
      <ol>${toc}</ol>
    </div>
    ${sections}
  </main>
</body>
</html>`;

function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    "google-chrome",
    "google-chrome-stable",
    "chromium",
    "chromium-browser",
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      if (path.isAbsolute(candidate)) {
        if (existsSync(candidate)) return candidate;
      } else {
        execFileSync("which", [candidate], { stdio: "pipe" });
        return candidate;
      }
    } catch {
      // try next
    }
  }
  return null;
}

const chrome = findChrome();
if (!chrome) {
  console.error(
    "No Chrome/Chromium found. Set CHROME_BIN to your browser binary and re-run.",
  );
  process.exit(1);
}

const tmpDir = await mkdtemp(path.join(os.tmpdir(), "sigma-guide-pdf-"));
const htmlPath = path.join(tmpDir, "guide.html");
try {
  await writeFile(htmlPath, html, "utf8");
  await mkdir(path.dirname(OUT_PATH), { recursive: true });
  execFileSync(
    chrome,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-pdf-header-footer",
      `--print-to-pdf=${OUT_PATH}`,
      `file://${htmlPath}`,
    ],
    { stdio: "pipe" },
  );
} finally {
  await rm(tmpDir, { recursive: true, force: true });
}

const { statSync } = await import("node:fs");
const size = statSync(OUT_PATH).size;
console.log(
  `Wrote ${path.relative(root, OUT_PATH)} (${(size / 1024).toFixed(1)} KB, ${guide.sections.length} sections)`,
);

import fs from 'node:fs';
import path from 'node:path';
import { suggestFromPhrase } from '../src/boxtape.js';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sample = path.join(root, 'samples/liteparse/report.json');
const outDir = path.join(root, 'out/demo');
fs.mkdirSync(outDir, { recursive: true });
const phrases = ['Executive Summary','The customer’s immediate question','A suitable approach'];
const results = phrases.map((phrase) => ({ phrase, result: suggestFromPhrase(sample, 1, phrase) }));
fs.writeFileSync(path.join(outDir, 'recipes.json'), JSON.stringify(results, null, 2));
const escapeHtml = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const cards = results.map(({ phrase, result }) => {
  const recipeLines = result.recipes.slice(0, 3).map((r) => `<li><b>${r.name}</b>: <code>${escapeHtml(r.code)}</code></li>`).join('\n');
  return `<section class="card"><h2>${escapeHtml(phrase)}</h2><p><b>anchors</b> left=${escapeHtml(String(result.anchors.left || '—'))} · above=${escapeHtml(String(result.anchors.above || '—'))} · below=${escapeHtml(String(result.anchors.below || '—'))}</p><ol>${recipeLines}</ol></section>`;
}).join('\n');
const html = `<!doctype html><html><head><meta charset="utf-8" /><title>Boxtape demo</title><style>body{font-family:Inter,ui-sans-serif,system-ui,sans-serif;background:#0b1020;color:#ecf2ff;margin:0;padding:32px}.wrap{max-width:1100px;margin:0 auto}.hero{display:grid;grid-template-columns:1.1fr .9fr;gap:24px;align-items:start}img{width:100%;border-radius:16px;border:1px solid rgba(255,255,255,.12)}.stack{display:grid;gap:16px}.card{background:#131a31;border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:18px}code{background:#0a0f1f;padding:2px 6px;border-radius:6px;color:#9dd4ff}h1,h2{margin:0 0 10px}p,li{line-height:1.5}.meta{color:#9eb2d0}</style></head><body><div class="wrap"><h1>Boxtape demo</h1><p class="meta">Playwright-style codegen for OCR boxes. Feed it LiteParse/Tesseract-style geometry, click a region, and get reusable selector recipes instead of hand-rolled coordinates.</p><div class="hero"><img src="../../samples/liteparse/page_1.png" alt="Page 1 screenshot" /><div class="stack">${cards}</div></div></div></body></html>`;
fs.writeFileSync(path.join(outDir, 'index.html'), html);

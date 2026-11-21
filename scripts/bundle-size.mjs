// node scripts/bundle-size.mjs: first-load JS (entry + modulepreload chunks) gzip vs the 180 KB budget (docs/15-performance-budget.md).
import fs from 'node:fs';
import zlib from 'node:zlib';

const html = fs.readFileSync('dist/index.html', 'utf8');
const files = [...html.matchAll(/(?:src|href)="\/?(assets\/[^"]+\.js)"/g)].map((m) => m[1]);
let raw = 0, gz = 0;
const per = [];
for (const f of files) { const b = fs.readFileSync(`dist/${f}`); const g = zlib.gzipSync(b).length; raw += b.length; gz += g; per.push([f, b.length, g]); }
if (process.argv.includes('--chunks')) for (const [f, r, g] of per.sort((a, b) => b[2] - a[2])) console.log(`  ${f.replace('assets/', '').padEnd(40)} ${(r / 1024).toFixed(1).padStart(7)} KB raw ${(g / 1024).toFixed(1).padStart(7)} KB gz`);
const entry = fs.readFileSync(`dist/${files[0]}`);
const kb = (n) => (n / 1024).toFixed(1);
console.log(`entry chunk: ${kb(entry.length)} KB raw, ${kb(zlib.gzipSync(entry).length)} KB gzip`);
console.log(`first load (${files.length} chunks): ${kb(raw)} KB raw, ${kb(gz)} KB gzip (budget 180 KB, target 160 KB)`);
if (gz / 1024 > 180) { console.error('FAIL: over the 180 KB budget'); process.exitCode = 1; }
else if (gz / 1024 > 160) console.warn('WARN: over the 160 KB target (still within the 180 KB budget)');

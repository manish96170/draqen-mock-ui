// node scripts/i18n-audit.mjs : per page/shell/kit folder, hard-coded English strings in JSX (text nodes + label/title/placeholder/aria-label attributes) vs t() calls.
import fs from 'node:fs';
import path from 'node:path';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const TEXT = />\s*([A-Z][a-z]+(?:[ ,.'’-]+[A-Za-z0-9()%/]+){0,12}[.…!?]?)\s*</g;
const ATTR = /\b(?:label|title|placeholder|aria-label|description|header|emptyLabel|addLabel)=["']([A-Z][a-z]+[^"'{}]*)["']/g;
const rows = [];
for (const root of ['src/pages', 'src/shell', 'src/templates']) {
  const groups = {};
  for (const f of walk(root).filter((x) => /\.jsx$/.test(x) && !/stories/.test(x))) {
    const key = root === 'src/pages' ? f.split('/')[2] : root;
    const src = fs.readFileSync(f, 'utf8');
    const g = (groups[key] ||= { lit: 0, t: 0 });
    g.lit += [...src.matchAll(TEXT)].length + [...src.matchAll(ATTR)].length;
    g.t += [...src.matchAll(/\bt(?:\.term)?\(/g)].length;
  }
  for (const [k, v] of Object.entries(groups)) rows.push({ area: k, ...v });
}
rows.sort((a, b) => b.lit - a.lit);
if (process.argv[2] === '--json') console.log(JSON.stringify(rows)); else {
  console.log(`hard-coded English strings (approx.): ${rows.reduce((n, r) => n + r.lit, 0)} in ${rows.filter((r) => r.lit).length} areas; t() calls: ${rows.reduce((n, r) => n + r.t, 0)}`);
  rows.filter((r) => r.lit).forEach((r) => console.log(`${String(r.lit).padStart(4)} literals / ${String(r.t).padStart(3)} t()  ${r.area}`));
}

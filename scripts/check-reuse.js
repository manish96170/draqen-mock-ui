// Heuristic guard rails (README "Rules"): run via `npm run check:reuse`.
//  1. page folders never import from other page folders
//  2. pages have no CSS of their own (new styled things go to src/ui-kit/<Name>/)
//  3. ui-kit never imports from the app (store, shell, pages ...): it must stay embeddable and store-free
//  4. any file > 150 non-blank lines fails (small-files rule); generated files are exempt
//  5. page components > 60 lines are flagged (error when the page folder also has inline-style heavy markup)
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve('src');
const EXEMPT = new Set(['ui-kit/index.js', 'ui-kit/all.css', 'ui-kit/Icon/paths.js', 'pages/inventory.js']);
const errors = [];
const warns = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}

for (const file of walk(SRC)) {
  const rel = path.relative(SRC, file).split(path.sep).join('/');
  if (!/\.(jsx?|css)$/.test(rel)) continue;
  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split('\n').filter((l) => l.trim()).length;
  if (lines > 150 && !EXEMPT.has(rel)) errors.push(`${rel}: ${lines} lines (max 150, split the file)`);
  if (!/\.jsx?$/.test(rel)) continue;
  const imports = [...src.matchAll(/(?:from|import)\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);

  const pageMatch = rel.match(/^pages\/([^/]+)\//);
  if (pageMatch) {
    const me = pageMatch[1];
    for (const imp of imports) {
      if (imp.startsWith('.')) {
        const target = path.relative(SRC, path.resolve(path.dirname(file), imp)).split(path.sep).join('/');
        const t = target.match(/^pages\/([^/.]+)(\/|$)/);
        if (t && t[1] !== me && !/^(index|inventory|PageStub)$/.test(t[1])) errors.push(`${rel}: page imports another page (${imp}); move shared code to src/ui-kit or src/store`);
      }
      if (/\.css$/.test(imp)) errors.push(`${rel}: pages must not have CSS (${imp}); create a ui-kit component instead`);
    }
    const fns = [...src.matchAll(/^(?:export default )?(?:export )?function ([A-Z]\w*)[^\n]*\{\n([\s\S]*?)\n\}/gm)];
    for (const f of fns) {
      const n = f[0].split('\n').length;
      const styles = (f[0].match(/style=\{\{/g) || []).length;
      if (n > 60) (styles > 3 ? errors : warns).push(`${rel}: component ${f[1]} is ${n} lines${styles > 3 ? ` with ${styles} inline style objects` : ''} (max 60, split or move into ui-kit)`);
    }
  }
  if (rel.startsWith('ui-kit/')) {
    for (const imp of imports) {
      if (!imp.startsWith('.')) continue;
      const target = path.relative(SRC, path.resolve(path.dirname(file), imp)).split(path.sep).join('/');
      if (!target.startsWith('ui-kit/')) errors.push(`${rel}: ui-kit must not import app code (${imp})`);
    }
  }
}

// every ui-kit folder needs index.jsx, styles.css? (optional), and a story
const kit = path.join(SRC, 'ui-kit');
for (const d of fs.readdirSync(kit, { withFileTypes: true })) {
  if (!d.isDirectory() || d.name.startsWith('_')) continue;
  const files = fs.readdirSync(path.join(kit, d.name));
  if (!files.includes('index.jsx')) errors.push(`ui-kit/${d.name}: missing index.jsx`);
  if (!files.some((f) => f.endsWith('.stories.jsx'))) errors.push(`ui-kit/${d.name}: missing <Name>.stories.jsx`);
}

warns.forEach((w) => console.warn(`warn  ${w}`));
errors.forEach((e) => console.error(`error ${e}`));
console.log(`check:reuse: ${errors.length} error(s), ${warns.length} warning(s)`);
process.exit(errors.length ? 1 : 0);

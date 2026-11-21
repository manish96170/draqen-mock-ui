// `npm run catalog:embed`: builds the Ladle catalogue into public/catalog (served at /catalog/ by `npm run dev` and by the production build).
// --if-missing (used by `npm run dev:all`): build only when public/catalog/index.html does not exist yet.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const out = 'public/catalog';
if (process.argv.includes('--if-missing') && fs.existsSync(`${out}/index.html`)) {
  console.log(`catalog: ${out} exists, reusing it (run \`npm run catalog:embed\` to rebuild)`);
  process.exit(0);
}
console.log('catalog: building Ladle into public/catalog (base /catalog/) ...');
const r = spawnSync('npx', ['ladle', 'build', '--outDir', out, '--base', '/catalog/'], { stdio: 'inherit' });
process.exit(r.status ?? 1);

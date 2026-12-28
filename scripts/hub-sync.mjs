// `npm run hub:sync`: builds src/hub/manifest.json (deterministic: no timestamps) from ../docs for the Review hub (#/hub).
import fs from 'node:fs';
import path from 'node:path';
import { STEPS } from './hub/steps.mjs';
import { CARDS_A } from './hub/cards-a.mjs';
import { CARDS_B } from './hub/cards-b.mjs';
import { spikeCards, spikeReportCount } from './hub/spikes.mjs';
import { DOCS, absOf, read, exists, listDir, docUrl, titleOf, statusOf, kb } from './hub/docs.mjs';
import { statsAndHealth, tourSteps } from './hub/stats.mjs';
import { unitStatus } from './hub/unitstatus.mjs';

const tile = (it) => {
  if (it.rel) {
    const text = read(it.rel);
    const st = statusOf(text);
    return { title: titleOf(text, it.rel), url: docUrl(it.rel), hint: it.hint || it.rel.replace(/^(repo|mock)\//, '$1: '), size: Buffer.byteLength(text), status: st.status, statusNote: st.note };
  }
  if (it.kind === 'file') return { title: it.title, url: it.url, hint: it.hint, size: fs.statSync(absOf(it.path)).size, status: 'draft', kind: 'file' };
  return { title: it.title, url: it.url, hint: it.hint, status: 'draft', kind: 'app' };
};

function expand(items) {
  const out = [];
  for (const it of items) {
    if (!it.dir) { out.push(it); continue; }
    for (const rel of listDir(it.dir)) if (!(it.skip && it.skip.test(rel))) out.push({ rel });
  }
  return out;
}

function card(spec) {
  const items = expand(spec.items || []);
  for (const it of items) if (it.rel && !exists(it.rel)) throw new Error(`hub: missing doc ${it.rel} (card ${spec.id})`);
  const tiles = items.map(tile);
  const total = tiles.reduce((n, t) => n + (t.size || 0), 0);
  const statuses = new Set(tiles.filter((t) => t.kind !== 'app').map((t) => t.status));
  const status = spec.status || (statuses.size === 1 ? [...statuses][0] : 'draft');
  const meta = tiles.length === 1 && tiles[0].size ? kb(total) : [tiles.length > 1 ? `${tiles.length} items` : '', total ? kb(total) : ''].filter(Boolean).join(' · ');
  const first = tiles[0];
  return {
    id: spec.id, title: spec.title, purpose: spec.purpose, why: spec.why, questions: spec.q, status, statusNote: spec.statusNote || (tiles.length === 1 ? tiles[0].statusNote : ''),
    verdict: spec.verdict, meta, size: total, open: { label: tiles.length > 1 ? 'Open first item' : 'Open', url: first.url, title: first.title }, tiles,
    personas: spec.personas || undefined, tour: spec.tour || undefined,
  };
}

const t0 = Date.now();
const specs = [...CARDS_A, ...CARDS_B].flatMap((c) => (c.id === 'spikes-index' ? [...spikeCards(), c] : [c]));
const ids = specs.map((s) => s.id);
if (new Set(ids).size !== ids.length) throw new Error('hub: duplicate card ids');
const { stats, health, personas, plans } = await statsAndHealth({ spikeReports: spikeReportCount() });
const steps = STEPS.map((s, i) => ({ ...s, n: i + 1, cards: specs.filter((c) => c.step === s.id).map(card) }));
const urls = new Set(steps.flatMap((s) => s.cards.flatMap((c) => c.tiles.map((t) => t.url))));
for (const p of [...personas, ...plans]) urls.add(p.url);
stats.artifacts = urls.size;
stats.cards = steps.reduce((n, s) => n + s.cards.length, 0);
const manifest = { version: 1, product: { name: 'Draqen', tagline: 'A self-hostable issue and project tracker: Linear speed, Jira workflow power, one deployment for many companies.' }, stats, steps, personas, plans, tour: tourSteps(), health, unitStatus: unitStatus() };
const out = path.resolve('src/hub/manifest.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
const json = `${JSON.stringify(manifest, null, 1)}\n`;
if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== json) fs.writeFileSync(out, json);
console.log(`hub:sync ${stats.cards} cards, ${stats.artifacts} links, ${(json.length / 1024).toFixed(0)} KB, ${Date.now() - t0} ms (${path.relative(process.cwd(), DOCS)})`);

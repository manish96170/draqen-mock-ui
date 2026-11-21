// node scripts/review-table.mjs : prints the route-by-route Markdown table (from review/crawl.json + inventory + aliases).
import fs from 'node:fs';
import { INVENTORY } from '../src/pages/inventory.js';
import { ALIASES } from '../src/pages/aliases.js';

const crawl = JSON.parse(fs.readFileSync('review/crawl.json', 'utf8'));
const i18n = Object.fromEntries(JSON.parse(fs.readFileSync('review/i18n-audit.json', 'utf8')).map((r) => [r.area, r.lit]));
const SHORT = { admin: 'A', superadmin: 'S', developer: 'D', dev_lead: 'DL', qa: 'QA', pm: 'PM', support_agent: 'SA', support_lead: 'SL', viewer: 'V', customer_admin: 'CA', customer_user: 'CU', guest: 'G' };
const at = (f) => crawl.filter(f);
const lines = ['| Route | Path | Area | Status | Opens for (Enterprise) | Plan | Phone 390 | i18n gaps | Notes |', '|---|---|---|---|---|---|---|---|---|'];
let works = 0, partial = 0, stub = 0;
for (const p of INVENTORY) {
  const has = fs.existsSync(`src/pages/${p.id}/page.jsx`);
  const personas = at((x) => x.tag === 'persona' && x.route === p.id && !x.forbidden && !x.lock).map((x) => SHORT[x.persona]);
  const lockFree = at((x) => x.plan === 'Free' && x.route === p.id)[0]?.lock;
  const phone = at((x) => x.tag === 'viewport' && x.viewport === 'phone' && x.route === p.id)[0];
  const tablet = at((x) => x.tag === 'viewport' && x.viewport === 'tablet' && x.route === p.id)[0];
  const lit = i18n[p.id] || 0;
  const notes = [];
  let status = 'works';
  if (!has && ALIASES[p.id]) { status = 'partial'; notes.push(`no page of its own: redirects to \`${ALIASES[p.id]}\``); }
  else if (!has) { status = 'stub'; notes.push('placeholder page (spec only)'); }
  if (has && (phone?.wide || tablet?.wide)) { status = 'partial'; notes.push(`small horizontal overflow (${phone?.wide ? 'phone' : 'tablet'})`); }
  if (has && lit >= 30) notes.push('many hard-coded English strings');
  if (status === 'works') works++; else if (status === 'partial') partial++; else stub++;
  lines.push(`| ${p.id} | \`${p.path}\` | ${p.area} | ${status} | ${personas.join(' ') || '-'} | ${lockFree ? `Free locked (needs ${lockFree})` : p.feature ? `needs ${p.feature}` : 'all'} | ${phone ? (phone.wide ? 'overflow' : 'ok') : '-'} | ${lit || ''} | ${notes.join('; ')} |`);
}
console.log(`<!-- ${works} works, ${partial} partial, ${stub} stub -->`);
console.log(lines.join('\n'));

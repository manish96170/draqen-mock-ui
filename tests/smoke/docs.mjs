// `npm run smoke:docs`: opens every design doc route (diagrams + specs) in headless Chrome, waits for every mermaid block to settle,
// reports rendered/failed per file, checks /catalog/ is served and runs axe on a diagram page (light + dark). Fails on any failed block.
// SMOKE_URL=http://host:port -> use a running server; DOCS_ONLY=diagrams -> skip specs.
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

const { ctx, page, log } = await openApp(browser, base, { persona: 'admin' });
const links = () => page.evaluate(() => [...document.querySelectorAll('.dq-doctree a')].map((a) => a.getAttribute('href').replace('#/diagram/', '')));
await page.evaluate(() => { location.hash = '/diagrams'; });
await page.waitForSelector('.dq-doctree a');
const diagIds = await links();
await page.getByRole('tab', { name: /^Specs/ }).click();
await page.waitForFunction((n) => document.querySelector('.dq-doctree a') && document.querySelector('.dq-doctree a').getAttribute('href') !== n, diagIds[0] && `#/diagram/${diagIds[0]}`);
const ids = await links();
const all = process.env.DOCS_ONLY ? diagIds : [...diagIds, ...ids];

let rendered = 0, failed = 0, blocks = 0;
const bad = [];
for (const id of all) {
  const mark = { e: log.errors.length, x: log.exceptions.length };
  await page.evaluate((i) => { location.hash = `/diagram/${i}`; }, id);
  await page.waitForSelector('.dq-mdoc', { timeout: 15000 }).catch(() => bad.push(`${id}: no document`));
  await page.waitForFunction(() => ![...document.querySelectorAll('.dq-mmd')].some((m) => m.dataset.status === 'loading'), null, { timeout: 30000 }).catch(() => bad.push(`${id}: diagram still loading`));
  const r = await page.evaluate(() => { const m = [...document.querySelectorAll('.dq-mmd')]; return { n: m.length, ok: m.filter((x) => x.dataset.status === 'ready' && x.querySelector('svg')).length, tables: document.querySelectorAll('.dq-prose table').length }; });
  blocks += r.n; rendered += r.ok; failed += r.n - r.ok;
  if (r.n) console.log(`${id.padEnd(52)} diagrams ${r.ok}/${r.n}${r.n - r.ok ? '  FAILED' : ''}`);
  if (r.n - r.ok) bad.push(`${id}: ${r.n - r.ok} failed`);
  [...log.errors.slice(mark.e), ...log.exceptions.slice(mark.x)].forEach((m) => bad.push(`${id}: ${m}`));
}
console.log(`docs: ${all.length} documents, mermaid blocks ${blocks}: rendered ${rendered}, failed ${failed}`);

const cat = await ctx.request.get(`${base}/catalog/`);
if (!cat.ok() || !(await cat.text()).includes('ladle-root')) bad.push(`/catalog/ not served (${cat.status()}); run npm run catalog:embed`);
else console.log('catalog: /catalog/ served');

await page.evaluate(() => { location.hash = '/diagram/diagrams--A01-system-context'; });
await page.waitForSelector('.dq-mmd[data-status="ready"]');
await page.addScriptTag({ path: axePath });
for (const theme of ['light', 'dark']) {
  await page.evaluate((t) => { document.querySelector('.dq-root').dataset.theme = t; }, theme);
  await page.waitForTimeout(800);
  const res = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
  const serious = res.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  console.log(`axe ${theme}: ${res.violations.length} violations, ${serious.length} serious/critical`);
  serious.forEach((v) => bad.push(`axe ${theme} ${v.id}: ${v.nodes[0]?.target?.join(' ')}`));
}
await browser.close();
await server?.close();
bad.forEach((b) => console.error(b));
process.exit(bad.length ? 1 : 0);

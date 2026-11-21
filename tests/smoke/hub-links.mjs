// `npm run smoke:hub:links`: crawls every URL in src/hub/manifest.json against a dev server started (and stopped) by this script.
// Server paths (/db/explorer/, /catalog/, /files/*, /hub/) are fetched (HEAD + GET, must be 200 or redirect to the hub); app hash routes and
// document routes are opened in headless Chrome and must render content (no "Document not found", no console errors).
// SMOKE_URL=http://host:port uses a running server (a preview of dist works too).
import net from 'node:net';
import fs from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const manifest = JSON.parse(fs.readFileSync('src/hub/manifest.json', 'utf8'));
const urls = new Set(['/hub/', '/#/hub', '/#/diagrams', '/db/explorer/', '/browser-db/', '/catalog/']);
for (const s of manifest.steps) for (const c of s.cards) { urls.add(c.open.url); c.tiles.forEach((t) => urls.add(t.url)); }
[...manifest.personas, ...manifest.plans].forEach((p) => urls.add(p.url));
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const bad = [];
let fetched = 0, opened = 0;

for (const u of [...urls].filter((x) => !x.includes('#/'))) {
  const path = u.split('#')[0];
  for (const method of ['HEAD', 'GET']) {
    const r = await fetch(base + path, { method, redirect: 'manual' });
    const okRedirect = path === '/hub/' && r.status === 302 && (r.headers.get('location') || '').includes('#/hub');
    if (!(r.status === 200 || okRedirect)) bad.push(`${method} ${u} -> ${r.status}`);
  }
  fetched++;
}
for (const check of [['/db/explorer/', 'Draqen'], ['/browser-db/', 'Draqen browser database'], ['/files/pricing-model.csv', ','], ['/files/work-units.csv', ',']]) {
  const t = await (await fetch(base + check[0])).text();
  if (!t.includes(check[1]) || t.length < 1000) bad.push(`${check[0]}: unexpected body (${t.length} bytes)`);
}
const md = await fetch(`${base}/db/tables/01-identity-access.md`, { redirect: 'manual' });
if (md.status !== 302 || !(md.headers.get('location') || '').includes('#/diagram/db--tables--01-identity-access')) bad.push(`raw markdown not redirected to the viewer (${md.status})`);

const { ctx, log } = await openApp(browser, base, {});
const hashes = [...urls].filter((x) => x.includes('#/')).map((x) => x.split('#')[1]);
const queue = [...new Set(hashes)];
const worker = async () => {
  const page = await ctx.newPage();
  await page.goto(`${base}/#/inbox`);
  await page.waitForSelector('#dq-main', { timeout: 20000 });
  for (let p; (p = queue.shift());) {
    const mark = log.exceptions.length;
    await visit(page, p);
    if (p.startsWith('/diagram/')) {
      const ok = await page.waitForSelector('.dq-mdoc, .dq-ld', { timeout: 20000 }).then(() => true).catch(() => false);
      const txt = (await page.locator('#dq-main').innerText()).slice(0, 4000);
      if (!ok || /Document not found/.test(txt) || txt.length < 80) bad.push(`#${p}: no document rendered`);
    } else {
      await page.waitForFunction(() => (document.querySelector('#dq-main')?.innerText || '').trim().length > 20, null, { timeout: 10000 }).catch(() => {});
      const i = await page.evaluate(() => { const m = document.querySelector('#dq-main'); return { n: (m?.innerText || '').trim().length, nf: /page not found|something went wrong/i.test(m?.innerText || '') }; });
      if (i.n < 20 || i.nf) bad.push(`#${p}: blank or error page`);
    }
    if (log.exceptions.length > mark) bad.push(`#${p}: ${log.exceptions.at(-1)}`);
    opened++;
  }
  await page.close();
};
await Promise.all(Array.from({ length: 4 }, worker));

const page = await ctx.newPage();
await page.goto(`${base}/db/explorer/`);
await page.waitForFunction(() => document.body.innerText.length > 500, null, { timeout: 20000 });
console.log("explorer: loaded");
await browser.close();
await server?.close();
console.log(`hub links: ${urls.size} unique URLs, ${fetched} server URLs fetched (HEAD+GET), ${opened} app/document routes opened in Chrome, ${bad.length} problems`);
bad.forEach((b) => console.error(b));
process.exit(bad.length ? 1 : 0);

// Shared boilerplate for the mock-row smokes: a vite server, one browser page, `check`, an axe helper and the final report.
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });

export async function startSmoke(opts = {}) {
  let server, base = process.env.SMOKE_URL;
  if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
  const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
  const results = [];
  const check = (name, ok, info = '') => { results.push({ name, ok: !!ok, info }); };
  const open = async (o = {}) => {
    const app = await openApp(browser, base, { persona: 'admin', plan: 'Enterprise', ...opts, ...o });
    await app.page.addScriptTag({ path: axePath });
    app.page.setDefaultTimeout(6000);
    const axe = async (what) => { const r = await app.page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa'] })); const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'); check(`axe: 0 serious on ${what}`, bad.length === 0, bad.map((v) => `${v.id}:${v.nodes[0]?.target}`).join(',')); };
    return { ...app, axe };
  };
  const finish = async (logs = []) => {
    const all = logs.flatMap((l) => [...l.errors, ...l.exceptions]);
    check('No console errors or exceptions', all.length === 0, all.join(' | ').slice(0, 300));
    await browser.close(); await server?.close();
    results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} ${r.ok ? '' : r.info}`));
    const failed = results.filter((r) => !r.ok);
    console.log(`${results.length - failed.length}/${results.length} passed`);
    process.exit(failed.length ? 1 : 0);
  };
  return { open, check, finish };
}

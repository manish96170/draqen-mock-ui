// Shared boot for the Batch 50 row smokes: dev server, browser, axe, check()/report().
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });

export async function boot(opts = { persona: 'admin', plan: 'Enterprise' }) {
  let server, base = process.env.SMOKE_URL;
  if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
  const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
  const { page, log } = await openApp(browser, base, opts);
  await page.addScriptTag({ path: axePath });
  page.setDefaultTimeout(6000);
  const results = [];
  const check = (name, ok, info = '') => { results.push({ name, ok: !!ok, info }); if (process.env.SMOKE_VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : info}`); };
  const axe = async (what) => {
    const r = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa'] }));
    const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    check(`axe: 0 serious on ${what}`, bad.length === 0, bad.map((v) => `${v.id}:${v.nodes.map((n) => n.target).join(';')}`).join(','));
  };
  const dev = async (fn) => {
    await page.getByRole('button', { name: 'Open review toolbar' }).click();
    await fn(page.locator('aside[aria-label="Review toolbar"]'));
    await page.getByRole('button', { name: 'Close review toolbar' }).click();
    await page.waitForTimeout(250);
  };
  const setPersona = (id) => dev((t) => t.getByLabel('Persona', { exact: true }).selectOption(id));
  const done = async () => {
    check('No console errors or exceptions', log.errors.length === 0 && log.exceptions.length === 0, [...log.errors, ...log.exceptions].join(' | ').slice(0, 300));
    await browser.close(); await server?.close();
    results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} ${r.ok ? '' : r.info}`));
    console.log(`${results.filter((r) => r.ok).length}/${results.length} passed`);
    process.exit(results.some((r) => !r.ok) ? 1 : 0);
  };
  return { page, log, check, axe, dev, setPersona, done, base };
}

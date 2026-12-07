// Shared set-up of the insights smokes: dev server, browser, app in the admin persona, axe, check collector.
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });

const results = [];
const closers = [];
const logs = [];
export const check = (name, ok, info = '') => { results.push({ name, ok: !!ok, info }); };

/** May be called more than once (another data scale); `finish` closes everything and reports all checks. */
export async function start(opts = {}) {
  let server, base = process.env.SMOKE_URL;
  if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
  const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
  const { page, log } = await openApp(browser, base, { persona: 'admin', plan: 'Enterprise', ...opts });
  await page.addScriptTag({ path: axePath });
  page.setDefaultTimeout(6000);
  closers.push(async () => { await browser.close(); await server?.close(); }); logs.push(log);
  const axe = async (name) => {
    const res = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa'] }));
    const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    check(`axe: 0 serious or critical on ${name}`, bad.length === 0, bad.map((v) => `${v.id}:${v.nodes[0]?.html.slice(0, 80)}`).join(' | '));
  };
  const finish = async () => {
    const errs = logs.flatMap((l) => [...l.errors, ...l.exceptions]);
    check('No console errors or exceptions', errs.length === 0, errs.join(' | ').slice(0, 300));
    for (const c of closers) await c();
    results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} ${r.ok ? '' : r.info}`));
    const failed = results.filter((r) => !r.ok);
    console.log(`${results.length - failed.length}/${results.length} passed`);
    process.exit(failed.length ? 1 : 0);
  };
  const openInsights = async (path = '/team/ENG/issues') => {
    await visit(page, path); await page.locator('.dq-irow[data-issue-id]').first().waitFor();
    if (!(await page.locator('.dq-ichart').count())) { await page.getByRole('button', { name: /Insights/ }).first().click(); await page.waitForSelector('.dq-ichart'); }
  };
  const pane = () => page.locator('.dq-peek');
  const pick = async (label, value) => { await pane().getByLabel(label, { exact: true }).selectOption(value); await page.waitForTimeout(150); };
  const chips = async () => (await page.locator('.dq-chip').allInnerTexts()).map((t) => t.trim());
  const listTotal = async () => Number(await page.locator('#dq-main .dq-tabular').first().innerText());
  return { page, log, check, axe, finish, openInsights, pane, pick, chips, listTotal, visit };
}

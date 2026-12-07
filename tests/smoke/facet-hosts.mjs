// `npm run smoke:facet-hosts`: the Details facet panel on project, cycle and saved-view pages (F07b 9.2, M-FAC-5); never on My issues, inbox, triage, hidden for a guest or customer; axe; keyboard.
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const { page, log } = await openApp(browser, base, { persona: 'admin', plan: 'Enterprise' });
await page.addScriptTag({ path: axePath });
page.setDefaultTimeout(6000);
const results = [];
const check = (name, ok, info = '') => { results.push({ name, ok: !!ok, info }); };
const details = () => page.getByRole('button', { name: 'Details', exact: true });
const rowCount = (sel) => page.locator(sel).count();

// project issues tab
await visit(page, '/project/p-1');
await page.getByRole('tab', { name: /Issues/ }).click();
await page.locator('[role="grid"] [role="row"], table tbody tr').first().waitFor();
const projBefore = await rowCount('[role="grid"] [role="row"], table tbody tr');
await details().focus(); await page.keyboard.press('Enter');
await page.waitForSelector('.dq-facet');
check('Project issues: the Details button opens the facet panel by keyboard', (await page.getByRole('tab').allInnerTexts()).some((t) => t.startsWith('Labels')));
await page.getByRole('tab', { name: /Status/ }).click();
const first = page.locator('.dq-facet__row').first();
const n = Number(await first.locator('.dq-facet__count').innerText());
await first.locator('.dq-facet__see').click();
await page.waitForTimeout(300);
const projAfter = await rowCount('[role="grid"] [role="row"], table tbody tr');
const total = Number((await page.getByRole('tab', { name: /Issues/ }).innerText()).replace(/\D/g, ''));
check('Project: See issues chip narrows the table to the facet count', projAfter - (projBefore - total) === n && (await page.locator('.dq-chip').allInnerTexts()).some((t) => t.startsWith('status:')), `${projAfter} rows of ${projBefore}, total ${total}, count ${n}`);
check('Project: the chip is removable', (await page.getByRole('button', { name: 'Remove status chip' }).count()) === 1);
const res = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa'] }));
const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
check('axe: 0 serious on the project host', bad.length === 0, bad.map((v) => v.id).join(','));

// cycle
await visit(page, '/team/ENG/cycles');
await page.waitForSelector('[role="grid"], table');
check('Cycle issues: Details button present, panel open from the personal state', (await details().count()) === 1);
await page.waitForSelector('.dq-facet');
check('Cycle issues: facet panel shows', (await page.locator('.dq-facet__row').count()) > 0);

// saved view
await visit(page, '/view/v-urgent');
await page.waitForSelector('.dq-facet');
check('Saved view: facet panel on Results', (await page.locator('.dq-facet__row').count()) > 0);
const vFirst = page.locator('.dq-facet__row').first();
const vn = Number(await vFirst.locator('.dq-facet__count').innerText());
await vFirst.locator('.dq-facet__see').click();
await page.waitForTimeout(500);
check('Saved view: chip added', (await page.locator('.dq-chip').count()) > 0 && vn > 0);
await page.getByRole('tab', { name: 'Display' }).click();
await page.getByRole('tab', { name: 'Results' }).click();
check('Saved view: panel survives tab switch', (await page.locator('.dq-facet').count()) === 1);

// excluded surfaces
for (const [name, path] of [['My issues', '/my-issues'], ['Inbox', '/inbox'], ['Triage', '/triage']]) {
  await visit(page, path); await page.waitForTimeout(300);
  check(`${name}: no Details button and no facet panel`, (await details().count()) === 0 && (await page.locator('.dq-facet').count()) === 0);
}
await browser.close();
const b2 = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
for (const persona of ['guest', 'customer_user']) {
  const g = await openApp(b2, base, { persona });
  g.page.setDefaultTimeout(4000);
  let shown = 0;
  for (const p of ['/project/p-1', '/team/ENG/cycles', '/view/v-urgent', '/team/ENG/issues']) { await visit(g.page, p); await g.page.waitForTimeout(250); shown += await g.page.locator('.dq-facet').count() + await g.page.getByRole('button', { name: 'Details', exact: true }).count(); }
  check(`${persona}: facet panel and toggle are hidden everywhere`, shown === 0, `${shown}`);
}
await b2.close(); await server?.close();
check('No console errors or exceptions', log.errors.length === 0 && log.exceptions.length === 0, [...log.errors, ...log.exceptions].join(' | ').slice(0, 300));
results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} ${r.ok ? '' : r.info}`));
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);

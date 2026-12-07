// `npm run smoke:group-total`: the group total toggle (F08b section 6): count or estimate sum on list headers and board columns, per-user override,
// hidden without estimates, disabled with a tooltip on mixed scales, "N unestimated" tooltip, keyboard, axe.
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
const totals = () => page.locator('.dq-irow--group .dq-gtotal');
const axe = async (what) => { const r = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa'] })); const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'); check(`axe: 0 serious on ${what}`, bad.length === 0, bad.map((v) => v.id).join(',')); };

await visit(page, '/team/ENG/issues');
await totals().first().waitFor();
const first = totals().first();
check('List header number is a button: "N issues, switch to estimate"', /^\d+ issues?, switch to estimate$/.test((await first.getAttribute('aria-label')) || ''), await first.getAttribute('aria-label'));
const count = Number(await first.innerText());
await first.focus(); await page.keyboard.press('Enter');
await page.waitForTimeout(200);
const lab = (await totals().first().getAttribute('aria-label')) || '';
check('Enter switches to the estimate sum (aria-label names it)', /^Total estimate [\d.]+ points, switch to count$/.test(lab), lab);
const sum = Number(await totals().first().innerText());
check('The sum has at most one decimal', Number.isFinite(sum) && Math.abs(sum * 10 - Math.round(sum * 10)) < 1e-9, String(sum));
await totals().first().hover();
await page.waitForSelector('.dq-tooltip');
const tip = await page.locator('.dq-tooltip').first().innerText();
check('The tooltip says "N unestimated" (unestimated issues count 0)', /^\d+ unestimated$/.test(tip) && Number(tip.split(' ')[0]) <= count, tip);
await axe('the list header total');
const firstTitle = await page.locator('.dq-irow--group b').first().innerText();
await page.getByRole('button', { name: /board/i }).first().click();
await page.waitForSelector('.dq-board__col');
const sameCol = page.locator(`.dq-board__col[aria-label=${JSON.stringify(firstTitle)}] .dq-gtotal`);
const colBtn = page.locator('.dq-board__head .dq-gtotal').first();
check('The override is per user and carries to the board column', (await colBtn.getAttribute('data-total-mode')) === 'estimate');
check('Board column sum equals the list header sum of the same group', Number(await sameCol.innerText()) === sum, `${firstTitle}: ${await sameCol.innerText()} vs ${sum}`);
await colBtn.click();
check('Clicking a board column number switches back to the count', (await page.locator('.dq-board__head .dq-gtotal').first().getAttribute('data-total-mode')) === 'count');
await page.getByRole('button', { name: /list/i }).first().click();
await totals().first().waitFor();
check('Back on the list the choice is count again (one shared per-user setting)', (await totals().first().getAttribute('data-total-mode')) === 'count');

await visit(page, '/team/SUP/issues');
await page.locator('.dq-irow--group').first().waitFor();
check('A team without estimates shows a plain count, no toggle', (await page.locator('.dq-irow--group .dq-gtotal').count()) > 0 && (await totals().first().evaluate((e) => e.tagName)) === 'SPAN' && (await page.locator('.dq-irow--group button.dq-gtotal').count()) === 0);

await visit(page, '/view/v-all-open');
await page.getByRole('tab', { name: 'Display' }).click();
await page.getByLabel('Layout', { exact: true }).selectOption('board');
await page.getByRole('tab', { name: 'Results' }).click();
await page.waitForSelector('.dq-board__head .dq-gtotal');
const dis = page.locator('.dq-board__head .dq-gtotal').first();
check('Mixed scales: the total is disabled', (await dis.getAttribute('aria-disabled')) === 'true');
await dis.hover();
await page.waitForSelector('.dq-tooltip');
check('Mixed scales: a tooltip explains why', /different estimate scales/.test(await page.locator('.dq-tooltip').first().innerText()));
await dis.click({ force: true });
check('A disabled total does not switch', (await dis.getAttribute('data-total-mode')) === 'count');
await axe('the disabled total');
check('No console errors or exceptions', log.errors.length === 0 && log.exceptions.length === 0, [...log.errors, ...log.exceptions].join(' | ').slice(0, 300));
await browser.close(); await server?.close();
results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} ${r.ok ? '' : r.info}`));
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);

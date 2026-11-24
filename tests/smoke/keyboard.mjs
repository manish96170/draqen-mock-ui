// `npm run smoke:keys`: Esc/Enter/arrow behaviour of Dialog, Command menu, Popover/Picker, Tabs, lists; Tab order shows a visible focus ring.
import net from 'node:net';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const { page } = await openApp(browser, base, {});
const results = [];
const check = (name, ok, info = '') => results.push({ name, ok: !!ok, info });
const active = () => page.evaluate(() => { const a = document.activeElement; return `${a?.tagName}.${a?.className?.toString().slice(0, 30)}|${a?.getAttribute('aria-label') || a?.textContent?.slice(0, 20)}`; });
const inLayer = (sel) => page.evaluate((s) => !!document.activeElement?.closest(s), sel);

await visit(page, '/team/ENG/issues');
await page.waitForSelector('.dq-vl__row');
// Dialog: open with C, focus trapped inside, Esc closes and focus returns
await page.locator('.dq-vl').first().focus();
await page.keyboard.press('c');
await page.waitForSelector('[role=dialog][aria-modal=true]', { timeout: 4000 }).catch(() => {});
check('Dialog opens with C', await page.locator('[role=dialog][aria-modal=true]').count());
check('Dialog moves focus inside', await inLayer('[role=dialog]'), await active());
await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
check('Dialog traps Tab', await inLayer('[role=dialog]'), await active());
await page.keyboard.press('Escape');
await page.waitForTimeout(250);
check('Esc closes Dialog', (await page.locator('[role=dialog][aria-modal=true]').count()) === 0);
check('Focus returns after Dialog', !(await inLayer('[role=dialog]')), await active());
// Command menu: Mod+K, type, Enter navigates, Esc closes
await page.keyboard.press('Meta+k');
await page.waitForSelector('[role=combobox][aria-controls=dq-cmd-list]', { timeout: 4000 }).catch(() => {});
check('Command menu opens (Mod+K)', await page.locator('#dq-cmd-list').count());
await page.keyboard.type('my issues');
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
check('Command menu Enter navigates', (await page.evaluate(() => location.hash)) === '#/my-issues', await page.evaluate(() => location.hash));
await page.keyboard.press('Meta+k'); await page.waitForTimeout(200); await page.keyboard.press('Escape'); await page.waitForTimeout(200);
check('Esc closes command menu', (await page.locator('#dq-cmd-list').count()) === 0);
// Picker: status trigger opens on Enter, arrows move, Enter selects, Esc closes
await visit(page, '/issue/ENG-1'); await page.waitForSelector('#dq-main button[aria-haspopup=listbox]');
const trigger = page.locator('#dq-main button[aria-haspopup=listbox]').first();
await trigger.focus(); await page.keyboard.press('Enter');
await page.waitForSelector('.dq-popover [role=option], .dq-popover [role=listbox]', { timeout: 3000 }).catch(() => {});
check('Picker opens on Enter', await page.locator('.dq-popover').count());
check('Picker focus inside popover', await inLayer('.dq-popover'), await active());
await page.keyboard.press('ArrowDown'); await page.keyboard.press('Escape'); await page.waitForTimeout(250);
check('Esc closes Picker', (await page.locator('.dq-popover').count()) === 0);
check('Focus returns to Picker trigger', await page.evaluate(() => document.activeElement?.matches('button[aria-haspopup=listbox]')), await active());
// Tabs: roving tabindex + arrows
await visit(page, '/my-issues');
const tabs = page.locator('[role=tablist]').first().locator('[role=tab]');
await tabs.first().focus(); await page.keyboard.press('ArrowRight');
check('Tabs ArrowRight selects next', (await tabs.nth(1).getAttribute('aria-selected')) === 'true');
check('Tabs roving tabindex', (await tabs.nth(0).getAttribute('tabindex')) === '-1' && (await tabs.nth(1).getAttribute('tabindex')) === '0');
// List: container is one tab stop; arrows move the active row
await page.waitForSelector('.dq-vl__row');
const before = await page.evaluate(() => [...document.querySelectorAll('.dq-vl__row')].findIndex((r) => r.getAttribute('aria-current') === 'true'));
await page.locator('.dq-vl').first().focus(); await page.keyboard.press('ArrowDown');
const after = await page.evaluate(() => [...document.querySelectorAll('.dq-vl__row')].findIndex((r) => r.getAttribute('aria-current') === 'true'));
check('List ArrowDown moves active row', after === before + 1, `${before}->${after}`);
// Visible focus: tab through the first controls and require a ring
await visit(page, '/preferences'); await page.locator('body').click({ position: { x: 5, y: 5 } });
let ringless = 0, seen = 0;
for (let i = 0; i < 25; i++) {
  await page.keyboard.press('Tab');
  const r = await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const c = getComputedStyle(a); return { ring: (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== 'none', tag: a.tagName, cls: String(a.className).slice(0, 30), label: a.getAttribute('aria-label') }; });
  if (r) { seen++; if (!r.ring) { ringless++; results.push({ name: `no focus ring on ${r.tag}.${r.cls} ${r.label || ''}`, ok: false, info: '' }); } }
}
check(`Focus ring visible on ${seen} tab stops`, ringless === 0, `${ringless} without`);
// Leader chord, queue N and rule editor T / Mod+Shift+Enter
await visit(page, '/support/queue'); await page.waitForSelector('.dq-datatable, .dq-vl, [role=grid], table', { timeout: 5000 }).catch(() => {});
await page.waitForSelector('.dq-vl'); await page.locator('.dq-vl').first().focus();
await page.keyboard.press('n'); await page.waitForTimeout(400);
check('N claims next ticket in the queue', /#\/support\/ticket\//.test(await page.evaluate(() => location.hash)), await page.evaluate(() => location.hash));
await page.waitForSelector('textarea', { timeout: 4000 }).catch(() => {});
await page.locator('textarea').first().focus(); await page.keyboard.press('Control+Shift+Space'); await page.waitForTimeout(150);
check('Mod+Shift+Space opens the composer action menu', await page.locator('.dq-chordmenu').count());
check('Chord menu takes focus', await inLayer('.dq-chordmenu'), await active());
await page.keyboard.press('i'); await page.waitForTimeout(200);
check('Mod+Shift+Space then I toggles internal note', (await page.locator('.dq-reply.is-internal').count()) === 1);
await page.keyboard.press('Control+Shift+Space'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
check('Esc closes the chord menu and returns to the editor', (await page.locator('.dq-chordmenu').count()) === 0 && (await page.evaluate(() => document.activeElement?.tagName)) === 'TEXTAREA');
await visit(page, '/admin/rules'); await page.waitForTimeout(400);
await page.getByRole('button', { name: /new rule/i }).first().click().catch(() => {}); await page.waitForTimeout(300);
await page.locator('#dq-main h1, #dq-main').first().click({ position: { x: 5, y: 5 } });
await page.keyboard.press('t'); await page.waitForTimeout(200);
check('T opens the rule test panel', (await page.getByText('Runs the draft against a sample').count()) > 0);
await browser.close(); await server?.close();
const bad = results.filter((r) => !r.ok);
results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} ${r.info}`));
process.exit(bad.length ? 1 : 0);

// Screenshots of the issue menu inside the existing team issues list (fake seed data only): `node scripts/screens-menu.mjs` -> screenshots/issue-menu/*.png
import net from 'node:net';
import fs from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from '../tests/smoke/lib.mjs';

const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
const server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen();
const base = `http://127.0.0.1:${server.config.server.port}`;
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const { page } = await openApp(browser, base, {});
fs.mkdirSync('screenshots/issue-menu', { recursive: true });
const shot = (n) => page.screenshot({ path: `screenshots/issue-menu/${n}.png` });
const row = (i = 2) => page.locator('.dq-irow[data-issue-id]').nth(i);
const sub = async (name) => { await page.locator('.dq-am [role=menuitem]', { hasText: new RegExp(`^${name}`) }).first().hover(); await page.waitForTimeout(250); };
const close = async () => { for (let i = 0; i < 3 && (await page.locator('.dq-am').count()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(120); } };
await visit(page, '/team/ENG/issues'); await row().waitFor();
await row().click({ button: 'right' }); await page.waitForTimeout(300); await shot('row-menu');
for (const [n, f] of [['status', 'Status'], ['due-date', 'Due date'], ['labels', 'Labels'], ['assignee', 'Assignee'], ['create-related', 'Create related'], ['mark-as', 'Mark as'], ['copy', 'Copy'], ['remind-me', 'Remind me']]) { await sub(f); await shot(`submenu-${n}`); }
await close();
await row(3).locator('input[type=checkbox]').check(); await row(4).locator('input[type=checkbox]').check();
await page.getByRole('button', { name: 'Actions Mod+K' }).click(); await page.waitForTimeout(300); await shot('bulk-actions'); await close();
await page.getByRole('button', { name: 'Display' }).click(); await page.waitForTimeout(250); await shot('display-options'); await page.keyboard.press('Escape');
await page.locator('.dq-vl').first().focus(); await page.keyboard.press('Shift+I'); await page.waitForTimeout(500); await shot('insights-panel');
await browser.close(); await server.close();

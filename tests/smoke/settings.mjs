// `npm run smoke:settings`: workspace menu, help menu, user menu, `G S` / `O W` chords and the one settings side nav.
import net from 'node:net';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const bad = [];
const check = (ok, msg) => { if (!ok) bad.push(msg); console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); };
const items = async (page) => { await page.waitForSelector('.dq-popover [role=menuitem]'); return page.locator('.dq-popover [role=menuitem]').allTextContents(); };
const hash = (page) => page.evaluate(() => location.hash);

{
  const { ctx, page, log } = await openApp(browser, base, {});
  await visit(page, '/team/ENG/issues');
  await page.locator('.dq-sb__wsbtn').click();
  let list = await items(page);
  check(list.some((x) => x.startsWith('Settings')) && list.some((x) => x.startsWith('Invite and manage members')) && list.includes('Log out'), `workspace menu: ${list.join(' | ')}`);
  check(!list.some((x) => /Download apps|Switch workspace/.test(x)), 'download apps and switch workspace are hidden by default');
  await page.getByRole('menuitem', { name: /^Settings/ }).click();
  await page.waitForFunction(() => location.hash.startsWith('#/preferences'));
  const groups = await page.locator('.dq-setnav__label').allTextContents();
  check(['Personal', 'Issues', 'Projects', 'Features', 'Integrations', 'Administration', 'Your teams'].every((g) => groups.includes(g)), `settings side nav groups: ${groups.join(', ')}`);
  check((await page.locator('.dq-setnav__note').count()) > 5, 'planned pages show a note');
  await page.locator('.dq-setnav__item', { hasText: 'Loops' }).click();
  await page.waitForSelector('text=Planned, not in mock');
  check(true, 'planned page shows "Planned, not in mock"');
  await page.locator('.dq-setnav__item', { hasText: 'Members' }).click();
  await page.waitForFunction(() => location.hash === '#/admin/members');
  check(await page.locator('.dq-setnav').count() === 1, 'admin pages share the same side nav');
  await page.locator('.dq-setnav__item', { hasText: 'Notifications' }).click();
  check(await page.locator('.dq-setnav').count() === 1 && (await hash(page)) === '#/preferences/notifications', 'preferences pages sit inside the same side nav');
  await page.locator('#dq-main').click({ position: { x: 600, y: 300 } });
  await visit(page, '/team/ENG/issues');
  await page.keyboard.press('g'); await page.keyboard.press('s');
  await page.waitForFunction(() => location.hash === '#/preferences');
  check(true, 'G then S opens settings');
  await page.locator('.dq-setnav__item', { hasText: 'Teams' }).first().click();
  await visit(page, '/admin/team/ENG');
  await page.waitForFunction(() => location.hash.startsWith('#/admin/teams?team=ENG'));
  check(true, '/admin/team/ENG opens the team settings');
  await visit(page, '/team/ENG/issues');
  await page.locator('.dq-sb__userbtn').click();
  list = await items(page);
  check(list.includes('Profile') && list.includes('Preferences') && list.includes('Log out'), `user menu: ${list.join(' | ')}`);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Help' }).click();
  await page.waitForSelector('[role=dialog]');
  check(true, 'help opens the shortcut dialog when the host set no links');
  await page.keyboard.press('Escape');
  check(log.exceptions.length === 0, `no page exceptions ${log.exceptions.join(' ')}`);
  await ctx.close();
}
{
  const { ctx, page } = await openApp(browser, base, {});
  await page.evaluate(async () => { window.__dqKv.setItem('draqen-mock-state:v1:host', JSON.stringify({ helpLinks: true, downloadApp: true, workspaces: 3 })); await window.__dqKv.flush(); });
  await page.reload(); await page.waitForSelector('#dq-main');
  await page.getByRole('button', { name: 'Help' }).click();
  const help = await items(page);
  check(['Keyboard shortcuts', 'Download apps', 'Docs', 'Contact us', 'Community', 'Status', "What's new"].every((x) => help.some((h) => h.startsWith(x))), `help menu with host links: ${help.join(' | ')}`);
  await page.keyboard.press('Escape');
  await page.locator('.dq-sb__wsbtn').click();
  const ws = await items(page);
  check(!ws.some((x) => x.startsWith('Download')) && ws.some((x) => x.startsWith('Switch workspace')), 'host flags show switch workspace; Download apps lives in the Help menu only');
  await page.keyboard.press('Escape');
  await page.keyboard.press('o'); await page.keyboard.press('w');
  await page.waitForSelector('[role=dialog] >> text=Switch workspace');
  check(true, 'O then W opens the workspace switcher');
  await ctx.close();
}
{
  const { ctx, page } = await openApp(browser, base, { persona: 'customer_user', plan: 'Pro' });
  await visit(page, '/portal/tickets');
  check(!(await page.locator('.dq-sb__wsbtn').count()) && (await page.locator('.dq-sb__userbtn').count()) === 1, 'customer shell has the user menu and no workspace menu');
  await ctx.close();
}
await browser.close();
await server?.close();
if (bad.length) { console.error(`\nsmoke:settings FAILED:\n- ${bad.join('\n- ')}`); process.exit(1); }
console.log('\nsmoke:settings ok');

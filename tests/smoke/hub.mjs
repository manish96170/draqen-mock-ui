// `npm run smoke:hub`: the review hub route in headless Chrome: loads (no console errors), every Open/tile link is target=_blank rel=noopener,
// Reviewed checkbox + note persist across reload, export and prompt work, persona/plan URL shortcuts apply, /hub/ redirects, axe (light + dark, desktop + phone).
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit, inspect } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const bad = [];
const check = (ok, msg) => { if (!ok) bad.push(msg); console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); };

{
  const { ctx, page, log } = await openApp(browser, base, {});
  await visit(page, '/hub');
  await page.waitForSelector('.dq-hubpage');
  const links = await page.$$eval('.dq-hubpage a[href]', (as) => as.map((a) => ({ href: a.getAttribute('href'), target: a.target, rel: a.rel, label: a.getAttribute('aria-label') || a.textContent })));
  check(links.length > 200, `hub shows ${links.length} links`);
  const wrong = links.filter((l) => l.target !== '_blank' || !/noopener/.test(l.rel));
  check(wrong.length === 0, `all links open in a new tab with rel=noopener${wrong.length ? `: ${wrong.slice(0, 3).map((w) => w.href)}` : ''}`);
  check(await page.locator('.dq-hubcard').count() >= 40, 'cards rendered');
  check((await page.locator('.dq-stepper li').count()) >= 9, 'review order stepper');
  check(await page.getByText('Docs health').first().isVisible(), 'Docs health panel');

  const first = page.locator('.dq-hubcard').first();
  await first.getByRole('checkbox').check();
  await first.getByRole('button', { name: /add note/i }).click();
  await first.getByRole('textbox').fill('Section 7 is stale');
  await page.waitForTimeout(100);
  await page.reload(); await page.waitForSelector('.dq-hubpage');
  const again = page.locator('.dq-hubcard').first();
  check(await again.getByRole('checkbox').isChecked(), 'Reviewed checkbox persists across reload');
  check((await again.textContent()).includes('Section 7 is stale'), 'note persists across reload');
  check(new RegExp('1 of ' + (await page.locator('.dq-hubcard').count())).test(await page.locator('.dq-hubhero__aside').innerText()), 'progress ring counts 1 reviewed');

  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export my review notes' }).click()]);
  const text = await (await import('node:fs')).promises.readFile(await dl.path(), 'utf8');
  check(text.includes('- [x] **Plan for independent review**') && text.includes('> Section 7 is stale'), 'export contains checked item and note');
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await page.getByRole('button', { name: /Copy as prompt/ }).click();
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  check(!clip || clip.includes('review-findings.md'), 'prompt copied (or clipboard unavailable)');
  check(log.errors.length + log.exceptions.length === 0, `no console errors${log.errors.length ? `: ${log.errors[0]}` : ''}${log.exceptions.length ? `: ${log.exceptions[0]}` : ''}`);
  check(log.failed.length === 0, `no failed requests${log.failed.length ? `: ${log.failed[0]}` : ''}`);

  await page.getByRole('link', { name: /^Review hub$/ }).first().isVisible().then((v) => check(v, 'sidebar has the Review hub button'));
  await ctx.close();
}

for (const persona of ['customer_user', 'developer']) {
  const { ctx, page } = await openApp(browser, base, { persona });
  check(await page.getByRole('link', { name: /Review hub/ }).first().isVisible(), `sidebar Review hub button for ${persona}`);
  await ctx.close();
}

{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`${base}/hub/`);
  await page.waitForSelector('.dq-hubpage', { timeout: 20000 });
  check(page.url().endsWith('/#/hub'), '/hub/ lands on #/hub');
  await ctx.close();
  const ctx2 = await browser.newContext();
  const p2 = await ctx2.newPage();
  await p2.goto(`${base}/?persona=support_agent&plan=Pro#/`);
  await p2.waitForSelector('#dq-main', { timeout: 20000 });
  const s = await p2.evaluate(() => JSON.parse(window.__dqKv.getItem('draqen-mock-settings-v1')));
  const search = await p2.evaluate(() => location.search);
  check(s.persona === 'support_agent' && s.plan === 'Pro' && !search.includes('persona'), `persona and plan URL shortcuts apply (${s.persona}, ${s.plan}, ${search})`);
  await ctx2.close();
}

for (const [theme, viewport] of [['light', 'desktop'], ['dark', 'desktop'], ['light', 'phone'], ['dark', 'phone']]) {
  const { ctx, page } = await openApp(browser, base, { theme, viewport });
  await visit(page, '/hub');
  await page.waitForSelector('.dq-hubpage');
  const ins = await inspect(page);
  check(!ins.wide && !ins.mainOverflow && !ins.lock && !ins.themeBlocks.length, `no horizontal overflow (${theme}, ${viewport})`);
  await page.addScriptTag({ path: axePath });
  await page.evaluate(() => document.querySelectorAll('.dq-hubcard details').forEach((d) => { d.open = true; }));
  const res = await page.evaluate(() => window.axe.run(document.querySelector('.dq-hubpage'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
  const serious = res.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  check(serious.length === 0, `axe ${theme}/${viewport}: ${res.violations.length} violations, ${serious.length} serious${serious[0] ? ` (${serious[0].id}: ${serious[0].nodes[0]?.target?.join(' ')})` : ''}`);
  await ctx.close();
}
await browser.close();
await server?.close();
process.exit(bad.length ? 1 : 0);

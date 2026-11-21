// node scripts/screens.mjs <base> : review/screens/<persona>/<route>-{light,dark}.png (admin: all routes desktop; admin-phone: key pages; a few other personas).
import fs from 'node:fs';
import { chromium } from 'playwright';
import { ROUTE_LIST, openApp, visit } from '../tests/smoke/lib.mjs';

const base = process.argv[2] || 'http://localhost:5391';
const OUT = 'review/screens';
const KEY = ['team-issues', 'issue-detail', 'inbox', 'home', 'support-queue', 'admin-roles', 'admin-rules', 'dashboards', 'instance-ban-preview', 'preferences', 'kb', 'new-issue'];
const jobs = [
  { dir: 'admin', persona: 'admin', routes: ROUTE_LIST },
  { dir: 'admin-phone', persona: 'admin', viewport: 'phone', routes: ROUTE_LIST.filter((r) => KEY.includes(r.id)) },
  { dir: 'superadmin', persona: 'superadmin', routes: ROUTE_LIST.filter((r) => r.id.startsWith('instance') || r.id.startsWith('admin-billing')) },
  { dir: 'support_agent', persona: 'support_agent', routes: ROUTE_LIST.filter((r) => /^(support|customer|kb)/.test(r.id)) },
  { dir: 'customer_user', persona: 'customer_user', routes: ROUTE_LIST.filter((r) => r.id.startsWith('portal')) },
  { dir: 'customer_user-phone', persona: 'customer_user', viewport: 'phone', routes: ROUTE_LIST.filter((r) => ['portal-tickets', 'portal-new'].includes(r.id)) },
  { dir: 'guest', persona: 'guest', routes: ROUTE_LIST.filter((r) => ['portal-kb', 'forbidden'].includes(r.id)) },
];
const browser = await chromium.launch({ channel: 'chrome' });
let n = 0;
await Promise.all(jobs.flatMap((j) => ['light', 'dark'].map(async (theme) => {
  fs.mkdirSync(`${OUT}/${j.dir}`, { recursive: true });
  const { ctx, page } = await openApp(browser, base, { persona: j.persona, theme, viewport: j.viewport });
  for (const r of j.routes) { await visit(page, r.path); await page.waitForTimeout(120); await page.screenshot({ path: `${OUT}/${j.dir}/${r.id}-${theme}.png` }); n++; }
  if (j.dir === 'admin') {
    await visit(page, '/team/ENG/issues'); await page.keyboard.press('c'); await page.waitForSelector('[role=dialog]', { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/${j.dir}/_dialog-create-${theme}.png` }); await page.keyboard.press('Escape'); n++;
  }
  await ctx.close();
})));
await browser.close();
console.log(`${n} screenshots in ${OUT}`);

// node scripts/screens-reviews.mjs <base> : review/screens/reviews/<page>-{light,dark}-{desktop,phone}.png (code review pages).
import fs from 'node:fs';
import { chromium } from 'playwright';
import { openApp, visit, inspect } from '../tests/smoke/lib.mjs';

const base = process.argv[2] || 'http://localhost:5391';
const OUT = 'review/screens/reviews';
fs.mkdirSync(OUT, { recursive: true });
const tab = (name) => async (page) => { await page.getByRole('tab', { name }).click(); await page.waitForTimeout(700); };
const PAGES = [
  ['reviews', '/reviews'], ['review-overview', '/review/pr-2'], ['review-files', '/review/pr-1', tab(/Files/)],
  ['review-files-split', '/review/pr-1', async (p) => { await tab(/Files/)(p); await p.keyboard.press('Meta+b'); await p.waitForTimeout(300); }],
  ['review-guide', '/review/pr-1', tab(/Guide/)], ['issue-pull-requests', '/issue/ENG-1', tab(/Pull requests/)], ['admin-repos', '/admin/reviews'], ['preferences-code', '/preferences/code-reviews'],
  ['team-reviews-mode', '/admin/teams', async (p) => { await p.getByRole('button', { name: 'Engineering' }).click(); await tab('Reviews')(p); }],
];
const browser = await chromium.launch({ channel: 'chrome' });
const wide = [];
await Promise.all(['light', 'dark'].flatMap((theme) => ['desktop', 'phone'].map(async (viewport) => {
  const { ctx, page } = await openApp(browser, base, { persona: 'admin', theme, viewport });
  for (const [name, path, act] of PAGES) {
    await visit(page, path); await page.waitForTimeout(250);
    if (act) await act(page);
    const i = await inspect(page);
    if (i.wide) wide.push(`${name}-${theme}-${viewport}: ${i.wide} overflowing (${(i.wideSample || []).join(', ')})`);
    await page.screenshot({ path: `${OUT}/${name}-${theme}-${viewport}.png` });
  }
  await ctx.close();
})));
await browser.close();
console.log(`${PAGES.length * 4} screenshots in ${OUT}`);
wide.forEach((w) => console.log(`overflow ${w}`));

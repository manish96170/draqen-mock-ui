// node scripts/theme-check.mjs <base>: per route, in light/dark/high-contrast, reports root theme mismatches and wrongly lit blocks.
import { chromium } from 'playwright';
import { ROUTE_LIST, openApp, visit, inspect } from '../tests/smoke/lib.mjs';
const base = process.argv[2] || 'http://localhost:5391';
const browser = await chromium.launch({ channel: 'chrome' });
const out = [];
await Promise.all([['light', ''], ['dark', ''], ['light', 'more'], ['dark', 'more']].map(async ([theme, contrast]) => {
  const { ctx, page } = await openApp(browser, base, { theme, contrast });
  for (const r of ROUTE_LIST) { await visit(page, r.path); const i = await inspect(page); if (i.theme !== theme || i.themeBlocks.length) out.push({ theme, contrast, route: r.id, root: i.theme, blocks: i.themeBlocks }); }
  await ctx.close();
}));
await browser.close();
console.log(JSON.stringify(out, null, 1));
console.log(`theme findings: ${out.length}`);

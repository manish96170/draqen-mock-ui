// Usage: node scripts/crawl.mjs <baseUrl> [out.json]  - crawls every route x persona x plan x viewport and records findings.
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { ROUTE_LIST, PERSONA_IDS, openApp, visit, inspect } from '../tests/smoke/lib.mjs';

const [base = 'http://localhost:5391', out = 'review/crawl.json'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome' });
const rows = [];
async function run(opts, tag) {
  const { ctx, page, log } = await openApp(browser, base, opts);
  for (const r of ROUTE_LIST) {
    const before = { e: log.errors.length, x: log.exceptions.length, f: log.failed.length };
    await visit(page, r.path);
    const i = await inspect(page);
    rows.push({ tag, ...opts, route: r.id, path: r.path, ...i, errors: log.errors.slice(before.e), exceptions: log.exceptions.slice(before.x), failed: log.failed.slice(before.f) });
  }
  await ctx.close();
}
await Promise.all([
  ...PERSONA_IDS.map((persona) => run({ persona, plan: 'Enterprise' }, 'persona')),
  ...['Free', 'Plus'].map((plan) => run({ persona: 'admin', plan }, 'plan')),
  ...['tablet', 'phone'].map((viewport) => run({ persona: 'admin', viewport }, 'viewport')),
  ...['dark'].map((theme) => run({ persona: 'admin', theme }, 'theme')),
]);
await browser.close();
writeFileSync(out, JSON.stringify(rows, null, 1));
const bad = rows.filter((r) => r.errors.length || r.exceptions.length || r.failed.length || r.crashed || r.notFound || r.missing.length || (r.blank && r.forbidden === false));
console.log(`visits ${rows.length}, with findings ${bad.length}`);

// `npm run smoke:a11y:reviews`: axe over the review pages and their open states (list, display menu, URL dialog, PR tabs, settings, inbox), light and dark.
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
const server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen();
const base = `http://127.0.0.1:${server.config.server.port}`;
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const out = [];
for (const theme of ['light', 'dark']) {
  const { ctx, page } = await openApp(browser, base, { persona: 'admin', theme });
  await page.addScriptTag({ path: axePath });
  const scan = async (name) => {
    await page.waitForTimeout(250);
    const r = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
    for (const v of r.violations) out.push({ theme, name, id: v.id, impact: v.impact, node: v.nodes[0]?.target?.join(' ').slice(0, 100), html: v.nodes[0]?.html.slice(0, 160) });
  };
  const tab = async (n) => { await page.getByRole('tab', { name: n }).click(); await scan(`pr-tab-${n}`); };
  await visit(page, '/reviews'); await scan('list');
  await page.getByRole('button', { name: 'Display' }).click(); await scan('display-menu'); await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Open PR by URL' }).click(); await page.getByLabel('Provider URL').fill('https://github.com/acme/mobile/pull/1249'); await scan('url-dialog'); await page.keyboard.press('Escape');
  await visit(page, '/review/pr-1'); await scan('pr-overview'); await tab(/Files/);
  await page.getByRole('switch', { name: 'Structural highlighting' }).setChecked(true, { force: true }); await scan('files-structural');
  await page.getByRole('button', { name: 'Split' }).first().click(); await scan('files-split');
  await page.getByRole('button', { name: /All changes/ }).click(); await scan('commit-filter'); await page.keyboard.press('Escape');
  await tab('Guide');
  await visit(page, '/review/pr-3'); await scan('pr-stack-merge');
  await visit(page, '/review/pr-8'); await scan('pr-queue-stale');
  await visit(page, '/review/pr-2'); await page.getByRole('tab', { name: 'Guide' }).click(); await scan('guide-stale');
  for (const p of ['/admin/reviews', '/preferences/code-reviews', '/inbox']) { await visit(page, p); await scan(p); }
  await visit(page, '/admin/reviews'); await page.getByRole('button', { name: 'Category rules (.gitattributes)' }).first().click(); await scan('rules-dialog');
  await ctx.close();
}
await browser.close(); await server.close();
const bad = out.filter((v) => v.impact === 'serious' || v.impact === 'critical');
console.log(`axe reviews: ${out.length} violations, serious/critical ${bad.length}`);
for (const v of out) console.log(`  ${v.impact} ${v.id} [${v.theme} ${v.name}] ${v.node}\n     ${v.html}`);
process.exit(bad.length ? 1 : 0);

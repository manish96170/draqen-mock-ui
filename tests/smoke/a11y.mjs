// `npm run smoke:a11y`: axe-core over a sample of 20 pages (light, plus dark on a subset). Fails on serious/critical violations.
// Usage: SMOKE_URL=http://localhost:5173 npm run smoke:a11y  (starts its own Vite when SMOKE_URL is unset). A11Y_ALL=1 -> every route.
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { ROUTE_LIST, openApp, visit } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const SAMPLE = ['inbox', 'drafts', 'team-issues', 'issue-detail', 'home', 'views', 'projects', 'roadmap', 'customers', 'support-queue', 'support-workspace', 'dashboards', 'admin-roles', 'admin-workflows',
  'admin-rules', 'admin-members', 'admin-fields', 'preferences', 'preferences-shortcuts', 'reviews', 'review-detail', 'admin-repos', 'preferences-code', 'kb', 'portal-tickets', 'portal-new', 'instance-health', 'diagrams', 'diagram-view'];
const sample = (process.env.A11Y_ALL ? ROUTE_LIST : ROUTE_LIST.filter((r) => SAMPLE.includes(r.id))).slice(0, process.env.A11Y_ALL ? 200 : 31);
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });

let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

const out = [];
const runs = [{ persona: 'admin', theme: 'light' }, { persona: 'admin', theme: 'dark' }, { persona: 'customer_user', theme: 'light' }];
await Promise.all(runs.map(async (opts) => {
  const { ctx, page } = await openApp(browser, base, opts);
  await page.addScriptTag({ path: axePath });
  for (const r of opts.persona === 'customer_user' ? ROUTE_LIST.filter((x) => x.id.startsWith('portal')) : sample) {
    await visit(page, r.path);
    await page.waitForTimeout(150);
    const res = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }));
    for (const v of res.violations) out.push({ run: `${opts.persona}/${opts.theme}`, route: r.id, id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes[0]?.target?.join(' ').slice(0, 90), html: v.nodes.slice(0, 2).map((n) => n.html.slice(0, 200)), contrast: v.id === 'color-contrast' ? v.nodes.map((n) => { const d = n.any?.[0]?.data || {}; return `${d.fgColor}/${d.bgColor} ${d.contrastRatio} ${n.target.join(' ').slice(-50)}`; }) : undefined, why: v.nodes[0]?.any?.[0]?.message || v.nodes[0]?.all?.[0]?.message || '' });
  }
  await ctx.close();
}));
await browser.close();
await server?.close();
const serious = out.filter((v) => v.impact === 'serious' || v.impact === 'critical');
const by = (list) => Object.entries(list.reduce((a, v) => { const k = `${v.impact} ${v.id}`; (a[k] ||= { pages: new Set(), nodes: 0, sample: v.sample }).pages.add(v.route); a[k].nodes += v.nodes; return a; }, {}));
console.log(`axe: ${sample.length} staff pages x 2 themes + ${ROUTE_LIST.filter((x) => x.id.startsWith('portal')).length} customer pages; violations ${out.length}, serious/critical ${serious.length}`);
for (const [k, v] of by(out)) console.log(`  ${k}: ${v.pages.size} pages, ${v.nodes} nodes, e.g. ${v.sample}`);
if (process.env.A11Y_CONTRAST) { const m = {}; for (const v of out) (v.contrast || []).forEach((c) => { const k = `${v.run.split('/')[1]} ${c.split(' ').slice(0, 2).join(' ')}`; (m[k] ||= new Set()).add(c.split(' ').slice(2).join(' ')); }); for (const [k, set] of Object.entries(m)) console.log(k, [...set].slice(0, 3).join(' ; ')); }
if (process.env.A11Y_VERBOSE) for (const v of serious) console.log(`${v.run} ${v.route} ${v.id}: ${v.sample}\n   ${v.html.join('\n   ')}\n   ${v.why}`);
process.exit(serious.length ? 1 : 0);

// `npm run smoke`: starts Vite on a free port, loads every inventory route per persona (and plan/theme variants) in headless Chrome
// and fails on console errors, uncaught exceptions, failed requests, crash/404 screens, blank pages and missing translation keys.
// SMOKE_FULL=1 -> all 12 personas. SMOKE_URL=http://host:port -> use a running server instead of starting one.
import net from 'node:net';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { ROUTE_LIST, PERSONA_IDS, openApp, visit, inspect } from './lib.mjs';

const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
const CORE = ['admin', 'superadmin', 'developer', 'support_agent', 'customer_user', 'guest'];
const personas = process.env.SMOKE_FULL ? PERSONA_IDS : CORE;
const runs = [...personas.map((persona) => ({ persona })), { persona: 'admin', plan: 'Free' }, { persona: 'admin', theme: 'dark', contrast: 'more' }, { persona: 'customer_user', viewport: 'phone' }];

let server, base = process.env.SMOKE_URL;
if (!base) {
  server = await createServer({ server: { port: await free(), strictPort: true, host: '127.0.0.1' }, logLevel: 'error' });
  await server.listen();
  base = `http://127.0.0.1:${server.config.server.port}`;
}
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

const failures = [];
const t0 = Date.now();
await Promise.all(runs.map(async (opts) => {
  const { ctx, page, log } = await openApp(browser, base, opts);
  const tag = Object.values(opts).join('/');
  for (const r of ROUTE_LIST) {
    const mark = { e: log.errors.length, x: log.exceptions.length, f: log.failed.length };
    await visit(page, r.path);
    const i = await inspect(page);
    const why = [
      ...log.errors.slice(mark.e), ...log.exceptions.slice(mark.x), ...log.failed.slice(mark.f),
      ...(i.crashed ? ['error screen'] : []), ...(i.notFound ? ['404 screen'] : []), ...(i.blank ? ['blank page'] : []), ...i.missing.map((k) => `missing translation ${k}`),
    ];
    if (why.length) failures.push(`[${tag}] ${r.id} (${r.path}): ${why.join(' | ').slice(0, 300)}`);
  }
  await ctx.close();
}));
await browser.close();
await server?.close();
const visits = runs.length * ROUTE_LIST.length;
console.log(`smoke: ${visits} page loads (${ROUTE_LIST.length} routes x ${runs.length} persona/plan/theme runs) in ${((Date.now() - t0) / 1000).toFixed(1)}s, ${failures.length} failing`);
failures.forEach((f) => console.error(f));
process.exit(failures.length ? 1 : 0);

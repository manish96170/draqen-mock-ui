// `npm run smoke:persist`: edits on pages using usePersistentState survive a reload and "Reset data" clears them.
import net from 'node:net';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const { page } = await openApp(browser, base, {});
const out = [];
const check = (n, ok) => out.push(`${ok ? 'PASS' : 'FAIL'} ${n}`);
await visit(page, '/admin/labels');
await page.getByLabel('New name').fill('qa-persist-label');
await page.getByRole('button', { name: 'Add', exact: true }).click();
const has = () => page.getByLabel('Name', { exact: true }).evaluateAll((els) => els.some((e) => e.value === 'qa-persist-label'));
check('label added', await has());
await page.reload(); await page.waitForSelector('#dq-main');
await visit(page, '/admin/labels');
check('label survives reload', await has());
await page.getByRole('button', { name: 'Open review toolbar' }).click();
await page.getByRole('button', { name: 'Reset data' }).click();
await page.waitForTimeout(800); await visit(page, '/admin/labels');
check('Reset data clears it', !(await has()));
await browser.close(); await server?.close();
console.log(out.join('\n'));
process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);

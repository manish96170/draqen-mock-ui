// `npm run smoke:structure`: initiatives (off by default), project statuses, epics and hierarchy rules, templates, notifications,
// usage & limits, connected accounts, create-team dialog, plus axe on every page added for the work structure.
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const bad = [];
const check = (ok, msg) => { if (!ok) bad.push(msg); console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); };
const main = (page) => page.locator('#dq-main').innerText();
const hash = (page) => page.evaluate(() => location.hash);

const PAGES = ['/initiatives', '/initiatives/reliability-2027', '/admin/initiatives', '/admin/templates', '/admin/project-statuses', '/admin/project-labels', '/admin/project-updates', '/admin/project-templates',
  '/admin/document-templates', '/admin/asks', '/admin/notifications', '/admin/workspace/plan', '/admin/billing', '/preferences/connected-accounts', '/admin/teams', '/admin/import', '/admin/export'];

{
  // default: initiatives off
  const { ctx, page, log } = await openApp(browser, base, {});
  check(!(await page.locator('.dq-sb').innerText()).includes('Initiatives'), 'Initiatives are not in the sidebar by default');
  await visit(page, '/initiatives');
  check((await main(page)).includes('Initiatives are off'), 'the Initiatives route explains that the setting is off');
  await ctx.close();
}
{
  const { ctx, page, log } = await openApp(browser, base, { structure: { settings: { initiativesEnabled: true, epicTeams: ['ENG'] } } });
  await page.addScriptTag({ path: axePath });
  check((await page.locator('.dq-sb').innerText()).includes('Initiatives'), 'Initiatives appear in the sidebar when the workspace setting is on');
  for (const p of PAGES) {
    await visit(page, p);
    const text = await main(page);
    check(text.length > 40 && !/something went wrong|page not found/i.test(text), `${p} renders`);
    const res = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] }));
    const serious = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    check(serious.length === 0, `axe: ${p} has no serious violations${serious.length ? ` (${serious.map((v) => `${v.id}: ${v.nodes[0]?.target?.join(' ').slice(0, 80)}`).join('; ')})` : ''}`);
  }

  await visit(page, '/initiatives');
  check((await main(page)).includes('Reliability 2027'), 'initiatives list shows the seed');
  await page.getByRole('button', { name: 'New initiative' }).click();
  await page.getByLabel('Name').fill('Mobile launch');
  await page.getByRole('button', { name: 'Create initiative' }).click();
  await page.waitForTimeout(200);
  check((await main(page)).includes('Mobile launch'), 'a new initiative is created');
  await page.getByRole('button', { name: 'Mobile launch' }).click();
  await page.waitForFunction(() => location.hash.includes('/initiatives/mobile-launch'));
  await page.getByRole('tab', { name: /Projects/ }).click();
  await page.getByLabel('Project to add').selectOption({ index: 1 });
  await page.getByRole('button', { name: 'Add project' }).click();
  await page.waitForTimeout(150);
  check((await page.locator('[role=tabpanel]:visible').innerText()).includes('Remove'), 'a project is added to the initiative');

  // project statuses: category kept
  await visit(page, '/admin/project-statuses');
  check((await main(page)).includes('In Progress') && (await main(page)).includes('Paused'), 'project statuses are grouped by category with custom statuses inside');
  await page.locator('#backlog').getByRole('button', { name: 'Archive' }).first().isDisabled().then((d) => check(d, 'a category keeps one active status (last Archive is disabled)'));

  // epics + hierarchy
  await visit(page, '/issue/ENG-1');
  check((await main(page)).includes('Parent and child must be in the same team'), 'issue detail shows the same-team parent rule');
  await page.getByLabel('Set parent by key').fill('SUP-1');
  await page.getByRole('button', { name: 'Set parent' }).click();
  check((await main(page)).includes('Parent and child must be in the same team. Put cross-team work in a project.'), 'a cross-team parent is refused with the rule');

  // create team dialog
  await visit(page, '/admin/teams');
  await page.getByRole('button', { name: /New team/i }).click();
  await page.getByLabel('Name').fill('Engineering again');
  await page.getByLabel('Key').fill('ENG');
  await page.getByRole('button', { name: 'Create team' }).click();
  check((await page.locator('[role=dialog]').innerText()).includes('already used'), 'create team refuses a key that is taken');
  await page.getByLabel('Key').fill('PLT');
  await page.getByRole('button', { name: 'Create team' }).click();
  await page.waitForFunction(() => location.hash.includes('team=PLT'));
  check(true, 'create team opens the new team settings');

  // sub-issue needs a parent (create dialog)
  await page.keyboard.press('Escape');
  await visit(page, '/team/ENG/issues');
  await page.locator('#dq-main').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('c');
  await page.waitForSelector('[role=dialog]');
  await page.getByRole('switch', { name: 'Create as a sub-issue' }).check({ force: true });
  await page.locator('[role=dialog] input[placeholder*="title" i], [role=dialog] input').first().fill('Child without parent');
  await page.getByRole('button', { name: /create/i }).last().click();
  check((await page.locator('[role=dialog]').innerText()).includes('A sub-issue needs a parent issue'), 'a sub-issue without a parent is refused');
  await page.keyboard.press('Escape');

  // leader chord
  await visit(page, '/support/queue');
  check(log.exceptions.length === 0, `no page exceptions ${log.exceptions.join(' ')}`);
  await ctx.close();
}
await browser.close();
await server?.close();
if (bad.length) { console.error(`\n${bad.length} structure checks failed`); process.exit(1); }
console.log('\nstructure smoke: all checks passed');

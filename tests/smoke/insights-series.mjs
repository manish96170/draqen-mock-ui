// `npm run smoke:insights-series`: burn-up and cumulative flow (F08c 4.2, 8; M-INS-4): offered on team and project scopes only with no extra filter, disabled with the reason otherwise,
// weekly and monthly steps, table equal to the seed, rollup lag note, project host (H17), no panel on cycle pages or saved views, keyboard, axe.
import { start, check } from './insights-lib.mjs';
import { generateSeed } from '../../src/data/seed/index.js';

const seed = generateSeed({ seed: 42, issueCount: 300 });
const eng = seed.issues.filter((i) => i.teamId === 't-eng' && !i.archivedAt);
const REASON = 'Burn-up uses all issues of this team, project or cycle';
const { page, axe, finish, openInsights, pane, pick, chips, visit } = await start();
const sw = () => pane().getByRole('group', { name: 'Chart type' });
const btn = (n) => sw().getByRole('button', { name: n, exact: true });
const rowsOf = async () => (await pane().locator('.dq-series tbody tr').allInnerTexts()).map((r) => r.split(/\s+/));
await openInsights();
check('Burn-up and Flow are offered on a team scope', (await btn('Burn-up').count()) === 1 && (await btn('Flow').count()) === 1 && (await btn('Burn-up').getAttribute('aria-disabled')) === null);
await btn('Burn-up').focus(); await page.keyboard.press('Enter'); await page.waitForSelector('.dq-series');
check('The chart switch is operable by keyboard and shows a burn-up', (await btn('Burn-up').getAttribute('aria-pressed')) === 'true' && /Burn-up of Engineering/.test(await pane().locator('.dq-series svg').first().getAttribute('aria-label')));
let rows = await rowsOf();
const lastRow = rows.at(-1);
const cols = (await pane().locator('.dq-series thead th').allInnerTexts());
const val = (r, name) => Number(r[r.length - cols.length + cols.indexOf(name)]);
check('The last point equals the team (scope, completed, canceled from the seed)', val(lastRow, 'Scope') === eng.length && val(lastRow, 'Completed') === eng.filter((i) => i.statusCategory === 'completed').length && val(lastRow, 'Canceled') === eng.filter((i) => i.statusCategory === 'canceled').length, `${lastRow} vs ${eng.length}`);
check('Scope, started and completed never decrease', ['Scope', 'Started', 'Completed'].every((c) => rows.every((r, k) => k === 0 || val(r, c) >= val(rows[k - 1], c))));
check('Lines differ by dash pattern and end label (not colour alone)', await page.evaluate(() => { const l = [...document.querySelectorAll('.dq-series__line')]; return l.length === 3 && new Set(l.map((x) => x.getAttribute('stroke-dasharray') || 'solid')).size === 3 && document.querySelectorAll('.dq-series__end').length === 3; }));
check('A rollup lag note is shown', (await pane().getByText(/Rollups refresh every 5 minutes/).count()) === 1);
const weeks = rows.length;
await pick('Step', 'month');
check('Monthly step has fewer points than weekly', (await rowsOf()).length < weeks && (await rowsOf()).length >= 1, `${(await rowsOf()).length} vs ${weeks}`);
await pick('Step', 'week');
await btn('Flow').click(); await page.waitForTimeout(200);
rows = await rowsOf();
const fcols = await pane().locator('.dq-series thead th').allInnerTexts();
const sum = (r) => r.slice(-(fcols.length - 1)).reduce((n, x) => n + Number(x), 0);
check('Cumulative flow stacks every status category and sums to the scope', fcols.includes('Done') && fcols.includes('Todo') && sum(rows.at(-1)) === eng.length, `${fcols} ${rows.at(-1)}`);
check('Flow areas have dash patterns on their edges', (await pane().locator('.dq-series svg g path[stroke-dasharray]').count()) >= 3);
await axe('the cumulative flow chart');

await btn('Bar').click();
await pick('Slice', 'priority'); await pane().locator('rect[data-rv]').first().click(); await page.waitForTimeout(400);
check('A See issues chip disables Burn-up and Flow with the reason', (await chips()).some((c) => c.startsWith('priority:')) && (await btn('Burn-up').getAttribute('aria-disabled')) === 'true' && (await btn('Flow').getAttribute('aria-disabled')) === 'true' && (await pane().getByText(REASON).count()) === 1);
await btn('Burn-up').click({ force: true });
check('A disabled chart type cannot be chosen', (await pane().locator('.dq-series').count()) === 0);
await page.getByRole('button', { name: 'Remove priority chip' }).click(); await page.waitForTimeout(300);
check('Removing the chip enables them again', (await btn('Burn-up').getAttribute('aria-disabled')) === null);
await btn('Burn-up').click(); await page.waitForSelector('.dq-series');
await visit(page, '/team/ENG/issues?view=active'); await page.locator('.dq-irow[data-issue-id]').first().waitFor(); await page.waitForTimeout(400);
check('A view tab (extra filter) disables the series and the saved Burn-up falls back to Bar', (await pane().locator('.dq-series').count()) === 0 && (await btn('Burn-up').getAttribute('aria-disabled')) === 'true' && (await pane().getByText(REASON).count()) === 1);

await visit(page, '/project/p-1'); await page.getByRole('tab', { name: /Issues/ }).click(); await page.waitForTimeout(300);
const insBtn = page.getByRole('button', { name: /^Insights( Plus)?$/ });
check('Project issue lists host Insights', (await insBtn.count()) === 1);
if (!(await page.locator('.dq-ichart').count())) await insBtn.click();
await page.waitForSelector('.dq-ichart');
check('The project host offers Burn-up and Flow and opens in the same slot as Details', (await btn('Burn-up').count()) === 1 && (await page.getByRole('button', { name: 'Details', exact: true }).getAttribute('aria-pressed')) === 'false');
await btn('Burn-up').click(); await page.waitForSelector('.dq-series');
const proj = seed.issues.filter((i) => i.projectId === 'p-1');
check('The project burn-up ends at the project issue count', proj.length > 0 ? val((await rowsOf()).at(-1), 'Scope') === proj.length : true, `${(await rowsOf()).at(-1)} vs ${proj.length}`);
await btn('Bar').click();
await pane().locator('rect[data-rv]').first().click(); await page.waitForTimeout(300);
check('Click-to-filter works on the project host', (await page.locator('.dq-chip').allInnerTexts()).some((c) => /^priority:/.test(c.trim())) && (await btn('Burn-up').getAttribute('aria-disabled')) === 'true');
await axe('the project Insights panel');

await visit(page, '/team/ENG/cycles'); await page.waitForTimeout(500);
check('Cycle pages have no Insights panel', (await page.getByRole('button', { name: /^Insights( Plus)?$/ }).count()) === 0);
await visit(page, '/view/v-urgent'); await page.waitForTimeout(500);
check('Saved views have no burn-up (no Insights host there)', (await page.getByRole('button', { name: 'Burn-up' }).count()) === 0 && (await page.getByRole('button', { name: /^Insights( Plus)?$/ }).count()) === 0);
await finish();

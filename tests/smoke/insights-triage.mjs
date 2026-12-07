// `npm run smoke:insights-triage`: Triage time measure (F08c 5, M-INS-2) and the Effort footer: the measure is offered, pending issues are excluded and counted
// in the footer "N still in triage", the table matches the seed, "N unestimated" on Effort, keyboard use of the selects, axe.
import { start } from './insights-lib.mjs';

const { page, check, axe, finish, openInsights, pane, pick } = await start();
await openInsights();
// Show triage issues so pending ones are part of the view.
await page.getByRole('button', { name: 'Display' }).click(); await page.waitForSelector('.dq-disp');
const box = page.getByLabel('Show triage issues'); if (!(await box.isChecked())) await box.check();
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
const opts = await pane().getByLabel('Measure', { exact: true }).locator('option').allInnerTexts();
check('Measure offers Triage time', opts.includes('Triage time (days)'), opts.join('|'));
await pane().getByLabel('Measure', { exact: true }).focus();
await page.keyboard.type('Triage'); await page.waitForTimeout(250);
check('The measure select is operable by keyboard', (await pane().getByLabel('Measure', { exact: true }).inputValue()) === 'triage_time');
const foot = (await pane().locator('tfoot').innerText().catch(() => '')).trim();
check('Footer counts issues still in triage', /^\d+ still in triage$/.test(foot) && Number(foot.match(/\d+/)[0]) > 0, foot);
const rowsText = await pane().locator('tbody tr th').allInnerTexts();
const sum = await pane().locator('tbody tr td:nth-child(2)').allInnerTexts();
check('Triage time values are in days and positive', sum.length > 1 && sum.slice(1).every((v) => Number(v) > 0), sum.join(','));
check('Pending issues are not a bucket value (no negative or empty durations)', rowsText.length > 1 && !sum.some((v) => /NaN|-/.test(v)));
await pick('Slice', 'created');
check('Triage time slices by another axis', (await pane().locator('tbody tr').count()) > 1);
await pick('Measure', 'effort');
const eff = (await pane().locator('tfoot').innerText().catch(() => '')).trim();
check('Effort footer shows N unestimated', /^\d+ unestimated$/.test(eff), eff);
check('Footer is gone for the count measure', await (async () => { await pick('Measure', 'count'); return (await pane().locator('tfoot').count()) === 0; })());
await pick('Measure', 'triage_time');
await axe('the Insights panel with Triage time');
await finish();

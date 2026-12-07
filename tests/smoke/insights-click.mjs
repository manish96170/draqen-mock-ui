// `npm run smoke:insights-click`: Insights click-to-filter (F08c 7, M-INS-5): bar, segment, table row, column and cell create transient "See issues" chips;
// chip counts equal the clicked value; No value; date bucket; keyboard (arrows + Enter); five chip limit; chart not narrowed by the chips; axe.
import { start } from './insights-lib.mjs';

const { page, check, axe, finish, openInsights, pane, pick, chips, listTotal } = await start();
await openInsights();
const total = async () => Number((await pane().locator('.dq-peek__title, h2').first().innerText()).match(/\d+/)?.[0]);
const before = await total();
await pick('Slice', 'priority');
const bars = pane().locator('rect[data-rv]');
check('Bars are keyboard controls with a name', (await bars.count()) > 0 && /^See issues: /.test((await bars.first().getAttribute('aria-label')) || ''));
const label = (await bars.first().getAttribute('aria-label')).replace('See issues: ', '');
const value = Number(label.match(/: (\d+)$/)?.[1]);
await bars.first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
check('Enter on a bar adds one slice chip', (await chips()).filter((c) => c.startsWith('priority:')).length === 1, (await chips()).join('|'));
check('The list shows exactly the clicked bar value', (await listTotal()) === value, `${await listTotal()} vs ${value}`);
check('The chart is not narrowed by its own chip (F07b RULE-1)', (await total()) === before, `${await total()} vs ${before}`);
await page.getByRole('button', { name: 'Remove priority chip' }).click(); await page.waitForTimeout(300);
check('The chip is removable', !(await chips()).some((c) => c.startsWith('priority:')));

await pick('Slice', 'status'); await pick('Segment', 'assignee');
const cells = pane().locator('rect[data-rv]');
const cellLabel = await cells.first().getAttribute('aria-label');
await cells.first().click(); await page.waitForTimeout(500);
const cs = await chips();
check('A segment creates the slice and the segment chip', cs.some((c) => c.startsWith('status:')) && cs.some((c) => c.startsWith('assignee:')), `${cellLabel} -> ${cs.join('|')}`);
check('Both chips narrow the list to the cell value', (await listTotal()) === Number(cellLabel.match(/: (\d+)$/)?.[1]), `${await listTotal()} vs ${cellLabel}`);
await page.getByRole('button', { name: 'Remove status chip' }).click(); await page.getByRole('button', { name: 'Remove assignee chip' }).click(); await page.waitForTimeout(300);

const row = pane().locator('tbody th button').first();
await row.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
check('A table row creates the slice chip', (await chips()).filter((c) => c.startsWith('status:')).length === 1);
await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown');
check('Arrow keys move between table cells (one tab stop)', await page.evaluate(() => document.activeElement?.closest('.dq-ichart__table') != null && document.activeElement !== document.querySelector('tbody th button')));
await page.getByRole('button', { name: 'Remove status chip' }).click(); await page.waitForTimeout(200);
const colBtn = pane().locator('thead th button').first();
await colBtn.click(); await page.waitForTimeout(300);
check('A column header creates the segment chip only', (await chips()).filter((c) => c.startsWith('assignee:')).length === 1 && !(await chips()).some((c) => c.startsWith('status:')));
await page.getByRole('button', { name: 'Remove assignee chip' }).click(); await page.waitForTimeout(200);
await pane().locator('tbody td button').nth(1).click(); await page.waitForTimeout(300);
check('A table cell creates both chips', (await chips()).filter((c) => /^(status|assignee):/.test(c)).length === 2);
for (const f of ['status', 'assignee']) await page.getByRole('button', { name: `Remove ${f} chip` }).click();

await pick('Segment', 'none'); await pick('Slice', 'assignee');
const none = pane().locator('rect[data-rv][aria-label^="See issues: No value"]');
if (await none.count()) {
  const n = Number((await none.first().getAttribute('aria-label')).match(/: (\d+)$/)?.[1]);
  await none.first().click(); await page.waitForTimeout(500);
  check('No value filters issues without that value', (await listTotal()) === n && (await chips()).some((c) => /^assignee: No value/.test(c)), `${await listTotal()} vs ${n}`);
  await page.getByRole('button', { name: 'Remove assignee chip' }).click();
} else check('No value bucket exists in the seed', false);

await pick('Slice', 'created');
const week = pane().locator('rect[data-rv]').first();
const wl = await week.getAttribute('aria-label'); const wn = Number(wl.match(/: (\d+)$/)?.[1]);
await week.click(); await page.waitForTimeout(500);
check('A date bucket creates a date-range chip with the bar count', (await chips()).some((c) => /^created_date: Week of /.test(c)) && (await listTotal()) === wn, `${await listTotal()} vs ${wn} (${wl})`);
await page.getByRole('button', { name: 'Remove created_date chip' }).click(); await page.waitForTimeout(300);

await pick('Slice', 'status'); await pick('Segment', 'assignee');
await pane().locator('tbody td button').nth(1).click();
for (const s of ['priority', 'project', 'label']) { await pick('Segment', 'none'); await pick('Slice', s); await pane().locator('rect[data-rv]').first().click(); await page.waitForTimeout(150); }
await pick('Slice', 'type'); await pane().locator('rect[data-rv]').first().click(); await page.waitForTimeout(300);
check('A sixth chip is refused with a warning', (await chips()).filter((c) => /^[a-zA-Z_]+: /.test(c)).length <= 5 && (await page.getByText('At most 5').count()) >= 1, (await chips()).join('|'));
await axe('the Insights panel with chips');
await finish();

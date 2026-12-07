// `npm run smoke:quick-filter`: quick value filters in the filter menu (F07c section 9, M-FILT-1): value search across fields, ranking, caps, conditions created and merged, combobox keyboard, empty state, axe.
import { boot } from './harness.mjs';
import { visit } from './lib.mjs';

const { page, check, axe, done } = await boot();
const input = () => page.getByRole('combobox', { name: 'Search values' });
const opts = () => page.getByRole('listbox', { name: 'Search values' }).getByRole('option');
const chips = () => page.locator('.dq-fchips [role=listitem]');
const open = async () => { await page.getByRole('button', { name: 'Filter', exact: true }).click(); await input().waitFor(); };
const rows = () => page.locator('[data-issue-id]').count();

await visit(page, '/team/ENG/issues');
await page.locator('[data-issue-id]').first().waitFor();
const before = await rows();
await open();
check('The value input is the first and focused control of the filter menu', await input().evaluate((e) => e === document.activeElement));
check('With no text no results are listed (the field list stays below)', (await opts().count()) === 0 && (await page.getByRole('option', { name: 'Status' }).count()) >= 1);

await input().fill('urgent');
await opts().first().waitFor();
const first = await opts().first().innerText();
check('Exact match ranks first ("Urgent" under Priority)', /^Urgent\s+is$/.test(first.replace(/\s+/g, ' ')), first);
const heads = await page.locator('.dq-quick__head').allInnerTexts();
check('Results sit under field headings', heads.includes('Priority'), heads.join(','));
await axe('the open value results');
await input().press('ArrowDown');
const active = await input().getAttribute('aria-activedescendant');
check('Arrow keys move aria-activedescendant', !!active || (await opts().count()) === 1, String(active));
await input().press('ArrowUp');
check('ArrowUp returns to the first result', (await input().getAttribute('aria-activedescendant')) === (await opts().first().getAttribute('id')));
await input().press('Enter');
await chips().first().waitFor();
check('Enter creates the condition "Priority is Urgent" and closes the menu', /Priority is Urgent/.test(await chips().first().innerText()) && (await input().count()) === 0);
const afterOne = await rows();
check('The list narrows to the condition', afterOne < before && afterOne > 0, `${before} -> ${afterOne}`);

await open();
await input().fill('high');
await opts().first().waitFor();
await page.getByRole('option', { name: /^High/ }).first().click();
await page.waitForTimeout(200);
check('A second value of the same field merges into one condition', (await chips().count()) === 1 && /Priority is Urgent, High/.test(await chips().first().innerText()), await chips().allInnerTexts());

await open();
await input().fill('bug');
await opts().first().waitFor();
const labels = await opts().allInnerTexts();
check('Multi-valued fields say "includes any"', labels.some((l) => /bug\s+includes any/.test(l.replace(/\s+/g, ' '))), labels.join('|'));
await page.getByRole('option', { name: /^bug\s+includes any/ }).click();
await page.waitForTimeout(200);
check('Label condition reads "includes any of"', (await chips().allInnerTexts()).some((t) => /Label includes any of bug/.test(t.replace(/\s+/g, ' '))), (await chips().allInnerTexts()).join('|'));

await open();
await input().fill('zzzzqq');
await page.getByText('No matching value').waitFor();
check('Empty state: "No matching value"', true);
await axe('the empty state');
await input().fill('e');
await opts().first().waitFor();
const n = await opts().count();
const perGroup = await page.locator('.dq-quick__group').evaluateAll((gs) => gs.map((g) => g.querySelectorAll('[role=option]').length));
check('At most 50 results and 10 per field', n <= 50 && perGroup.every((c) => c <= 10) && n > 10, `${n} results, groups ${perGroup.join(',')}`);
await page.keyboard.press('Escape');
check('Escape closes the menu', (await input().count()) === 0);
await done();

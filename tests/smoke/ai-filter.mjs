// `npm run smoke:ai-filter`: Filter with AI (F31, M-AI-1): visibility rules, 500 character limit, preview before apply, merge or replace, Edit, Discard,
// loading and cancel, unresolved, empty, error with retry, over budget, offline, keyboard, axe, and the promise that no issue text leaves the browser.
import { visit } from './lib.mjs';
import { boot } from './harness.mjs';

const { page, check, axe, dev, setPersona, done } = await boot();
const requests = [];
page.on('request', (r) => requests.push({ url: r.url(), body: r.postData() || '' }));
const box = () => page.getByRole('textbox', { name: 'Filter with AI' });
const chips = () => page.getByRole('list', { name: 'Active filters' }).locator('.dq-chip');
const openFilter = async () => { await page.getByRole('button', { name: 'Filter', exact: true }).click(); await page.getByRole('group', { name: 'Filter with AI' }).waitFor(); };
const ask = async (t) => { await box().fill(t); await page.keyboard.press('Enter'); };
const preview = () => page.getByRole('region', { name: 'Proposed filter' });
const reopen = async () => { if (!(await box().count())) await openFilter(); };

await visit(page, '/team/ENG/issues');
await openFilter();
const order = await page.evaluate(() => { const a = document.querySelector('[aria-label="Filter with AI"] input'); const q = document.querySelector('input[aria-label="Search values"], [aria-label="Search values"] input'); return !!q && !!(a.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING); });
check('The box is the first input area of the filter popover', order);
check('A visible note says the translator is a mock', (await page.getByRole('group', { name: 'Filter with AI' }).innerText()).includes('Mock'));
check('Counter starts at 0/500', (await page.getByText('0/500').count()) === 1);
await box().fill('x'.repeat(449));
check('No warning at 449', (await page.getByText(/Near the limit/).count()) === 0);
await box().fill('x'.repeat(450));
check('Warning at 450: "Near the limit: 450/500"', (await page.getByText('Near the limit: 450/500').count()) === 1);
await box().fill('y'.repeat(700));
check('Input is clipped at 500 characters', (await box().inputValue()).length === 500);
await box().fill('');

await ask('urgent issues assigned to me');
check('Loading state is announced', (await page.getByText('Working... Esc cancels.').count()) === 1);
await page.keyboard.press('Escape');
await page.waitForTimeout(700);
check('Esc cancels the request, keeps the popover open and shows nothing', (await box().count()) === 1 && (await preview().count()) === 0 && (await chips().count()) === 0);
await ask('urgent issues assigned to me');
await preview().waitFor();
check('Result is a preview with chips and a generated explanation', (await preview().getByRole('listitem').count()) === 2 && /Generated explanation \(mock\)/.test(await preview().innerText()), await preview().innerText());
check('The filter is NOT applied before Apply', (await chips().count()) === 0);
await axe('the AI preview');
await page.keyboard.press('Tab');
await page.getByRole('button', { name: 'Apply', exact: true }).focus();
await page.keyboard.press('Enter');
await page.waitForTimeout(250);
check('Apply (keyboard) adds the chips and closes the popover', (await chips().count()) === 2 && (await box().count()) === 0, String(await chips().count()));

await openFilter();
await ask('bugs');
await preview().waitFor();
await page.getByRole('button', { name: 'Apply', exact: true }).click();
await page.waitForTimeout(250);
check('A second proposal merges with AND (existing chips stay)', (await chips().count()) === 3, String(await chips().count()));
await openFilter();
await ask('high priority');
await preview().waitFor();
await page.getByRole('checkbox', { name: 'Replace current filter' }).check();
await page.getByRole('button', { name: 'Apply', exact: true }).click();
await page.waitForTimeout(250);
check('"Replace current filter" replaces the filter', (await chips().count()) === 1, String(await chips().count()));

await openFilter();
await ask('tagged zzzzz assigned to me');
await preview().waitFor();
check('Unknown names show as grey "Not found" chips and are not applied', (await preview().getByText('Not found: zzzzz').count()) === 1 && (await preview().getByRole('listitem').count()) === 2);
await a11yNote();
await page.getByRole('button', { name: 'Discard' }).click();
check('Discard clears the preview and changes nothing', (await preview().count()) === 0 && (await chips().count()) === 1);
await ask('tagged zzzzz');
await preview().waitFor();
check('With nothing resolved Apply is disabled', await page.getByRole('button', { name: 'Apply', exact: true }).isDisabled());
await page.getByRole('button', { name: 'Discard' }).click();
await ask('tell me a joke');
await page.getByText('No filter found in that sentence').waitFor();
check('A sentence with no filter shows "no filter found"', true);
await axe('the empty result');
await page.getByRole('button', { name: 'Discard' }).click();
await ask('done');
await preview().waitFor();
await page.getByRole('button', { name: 'Edit' }).click();
await page.waitForTimeout(250);
check('Edit loads the proposal into the filter and keeps the popover open', (await chips().count()) === 2 && (await box().count()) === 1, String(await chips().count()));
await page.keyboard.press('Escape');

await dev((t) => t.getByLabel('Provider: down, next call fails (ai.unavailable)').check({ force: true }));
await openFilter();
await ask('open bugs');
await page.getByText(/ai\.unavailable/).waitFor();
check('Provider down: error with a Retry button', (await page.getByRole('button', { name: 'Retry' }).count()) === 1);
await axe('the error state');
await page.getByRole('button', { name: 'Retry' }).click();
check('Retry runs the request again (still down: the error returns)', (await page.getByText('Working... Esc cancels.').count()) === 1);
await page.getByText(/ai\.unavailable/).waitFor();
await page.keyboard.press('Escape');
await dev((t) => t.getByLabel('Provider: down, next call fails (ai.unavailable)').uncheck({ force: true }));
await openFilter();
await ask('open bugs');
await preview().waitFor();
check('With the provider back, the same sentence gives a proposal', true);
await page.getByRole('button', { name: 'Discard' }).click();
await page.keyboard.press('Escape');

await dev((t) => t.getByLabel('Provider: token budget used (box disabled)').check({ force: true }));
await openFilter();
check('Over budget: the box is disabled with a reason', (await box().isDisabled()) && (await page.getByText(/paused until the next period/).count()) === 1);
await page.keyboard.press('Escape');
await dev((t) => t.getByLabel('Provider: token budget used (box disabled)').uncheck({ force: true }));
await dev((t) => t.getByLabel('Offline (queue writes)').check({ force: true }));
await openFilter();
check('Offline: disabled with "Needs a connection"', (await box().isDisabled()) && (await page.getByText('Needs a connection').count()) === 1);
await page.keyboard.press('Escape');
await dev((t) => t.getByLabel('Offline (queue writes)').uncheck({ force: true }));

for (const [label, name] of [['Flag: an AI provider is configured', 'no provider'], ['Setting: ai.filter.enabled', 'setting off']]) {
  await dev((t) => t.getByLabel(label).uncheck({ force: true }));
  await page.getByRole('button', { name: 'Filter', exact: true }).click();
  await page.getByRole('searchbox').or(page.getByRole('textbox', { name: 'Search values' })).first().waitFor().catch(() => {});
  check(`Hidden with ${name}`, (await box().count()) === 0);
  await page.keyboard.press('Escape');
  await dev((t) => t.getByLabel(label).check({ force: true }));
}
await dev((t) => t.getByLabel('Plan', { exact: true }).selectOption('Pro'));
await page.getByRole('button', { name: 'Filter', exact: true }).click();
await page.waitForTimeout(200);
check('Hidden below the Plus plan (entitlement ai)', (await box().count()) === 0);
await page.keyboard.press('Escape');
await dev((t) => t.getByLabel('Plan', { exact: true }).selectOption('Enterprise'));
await setPersona('viewer');
await page.getByRole('button', { name: 'Filter', exact: true }).click();
await page.waitForTimeout(200);
check('Hidden without ai.use (viewer)', (await box().count()) === 0);
await page.keyboard.press('Escape');
await setPersona('admin');
const leaked = requests.filter((r) => /urgent|assigned|tagged|joke|bugs/i.test(decodeURIComponent(r.url) + r.body));
check('No request carried the typed sentence anywhere (the translator is local)', leaked.length === 0, leaked.map((r) => r.url).join(','));
await done();

async function a11yNote() { await axe('the unresolved preview'); }

// `npm run smoke:filter-keys`: the new filter keys of F07c (M-FILT-2): Blocked by, Blocking, Related to, Duplicate of (has some / has none), Added to cycle, Release, Auto-closed; help text on the far-end rule; axe; keyboard.
import { boot } from './harness.mjs';
import { visit } from './lib.mjs';

const { page, check, axe, done } = await boot();
const total = async () => { await page.waitForTimeout(350); return Number((await page.locator('.dq-lp__sub .dq-tabular').first().innerText()).replace(/\D/g, '')); };
const chips = () => page.locator('.dq-fchips [role=listitem]');
const clear = async () => { for (let n = await chips().count(); n > 0; n = await chips().count()) { await page.locator('.dq-fchips').getByRole('button', { name: /^Remove/ }).first().click(); await page.waitForTimeout(100); } };
const filterBtn = () => page.getByRole('button', { name: 'Filter', exact: true });
async function addField(label, { op, value } = {}) {
  await filterBtn().click();
  await page.getByRole('combobox', { name: 'Search…' }).fill(label);
  await page.getByRole('option', { name: label, exact: true }).click();
  if (op) await page.getByRole('radio', { name: op }).check({ force: true });
  if (value) await page.getByRole('option', { name: value, exact: true }).click();
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  return total();
}

await visit(page, '/team/ENG/issues');
await page.locator('[data-issue-id]').first().waitFor();
const all = await total();
check('Team list has issues', all > 50, String(all));

for (const [label, key] of [['Blocked by', 'blocked'], ['Blocking', 'blocking'], ['Related to', 'related'], ['Duplicate of', 'duplicate']]) {
  const some = await addField(label, { op: 'has some' });
  await clear();
  const none = await addField(label, { op: 'has none' });
  await clear();
  check(`${label}: has some (${some}) and has none (${none}) split the list (${all})`, some > 0 && none > 0 && some + none === all, `${some}+${none} vs ${all}`);
}

await filterBtn().click();
await page.getByRole('combobox', { name: 'Search…' }).fill('Blocked by');
await page.getByRole('option', { name: 'Blocked by', exact: true }).click();
check('Builder help text states the far-end rule', /cannot read does not match/.test(await page.locator('.dq-popover').innerText()));
await axe('the relation filter builder');
await page.keyboard.press('Escape');

// keyboard only: field search, Enter, Tab to Apply
await filterBtn().focus(); await page.keyboard.press('Enter');
await page.getByRole('combobox', { name: 'Search…' }).fill('Blocking');
await page.getByRole('combobox', { name: 'Search…' }).press('ArrowDown').catch(() => {});
await page.getByRole('combobox', { name: 'Search…' }).press('Enter');
await page.getByRole('button', { name: 'Apply', exact: true }).focus(); await page.keyboard.press('Enter');
await chips().first().waitFor();
check('Keyboard: a relation condition can be added without a mouse', /Blocking has some/.test((await chips().first().innerText()).replace(/\s+/g, ' ')), await chips().allInnerTexts());
await clear();

const planned = await addField('Added to cycle', { value: 'Planned' }); await clear();
const later = await addField('Added to cycle', { value: 'Added later' }); await clear();
check(`Added to cycle: planned (${planned}) and added later (${later}) both exist and never overlap`, planned > 0 && later > 0 && planned + later <= all, `${planned}+${later}`);
const yes = await addField('Auto-closed', { value: 'Yes' }); await clear();
const no = await addField('Auto-closed', { value: 'No' }); await clear();
check(`Auto-closed: yes (${yes}) and no (${no}) split the list`, yes > 0 && yes + no === all, `${yes}+${no}`);

await filterBtn().click();
await page.getByRole('combobox', { name: 'Search values' }).fill('bill-2');
check('Release values come up in the quick value search', (await page.locator('.dq-quick__head', { hasText: 'Release' }).count()) === 1);
await page.getByRole('option', { name: /^bill-2\.0/ }).click();
await chips().first().waitFor();
const rel = await total();
check('Release condition reads "Release is bill-2.0" and narrows the list', /Release is bill-2\.0/.test((await chips().first().innerText()).replace(/\s+/g, ' ')) && rel > 0 && rel < all, `${rel} of ${all}`);
await axe('the list with new filter chips');
await done();

// `npm run smoke:display-default`: "Set as default" in the Display menu (F08b section 5, M-DISP-3): who sees it, the confirmation dialog, own overrides, reset,
// idempotence, stale-version conflict with Reload, offline reason, axe, keyboard.
import { boot } from './harness.mjs';
import { visit } from './lib.mjs';

const { page, check, axe, dev, setPersona, done } = await boot();
const menu = async () => { await page.getByRole('button', { name: 'Display', exact: true }).click(); await page.locator('.dq-disp').waitFor(); };
const closeMenu = async () => { await page.keyboard.press('Escape'); await page.locator('.dq-disp').waitFor({ state: 'detached' }).catch(() => {}); };
const setBtn = () => page.getByRole('button', { name: 'Set as default for everyone' });
const toast = (re) => page.locator('.dq-toast').filter({ hasText: re });

await visit(page, '/team/ENG/issues');
await menu();
check('Admin sees Set as default for everyone and Reset to default', (await setBtn().count()) === 1 && (await page.getByRole('button', { name: 'Reset to default' }).count()) === 1);
check('Reset to default is disabled while the user has no override', await page.getByRole('button', { name: 'Reset to default' }).isDisabled());
await page.getByLabel('Completed issues', { exact: true }).selectOption('7d');
await page.getByLabel('Ordering', { exact: true }).selectOption('priority');
check('Changing an option enables Reset to default', await page.getByRole('button', { name: 'Reset to default' }).isEnabled());
await axe('the Display menu footer');
await setBtn().focus(); await page.keyboard.press('Enter');
const dlg = page.getByRole('dialog', { name: 'Set as default for everyone' });
await dlg.waitFor();
const text = await dlg.innerText();
check('Dialog names the scope: All members of team Engineering', /All members of team Engineering/.test(text), text);
check('Dialog says members with their own options keep them', /keep them/.test(text));
check('Dialog lists what is saved (ordering priority) and not URL-only keys', /Ordering: Priority/.test(text) && !/peek/i.test(text));
await axe('the confirmation dialog');
await page.keyboard.press('Escape');
await dlg.waitFor({ state: 'detached' });
check('Escape cancels without saving (no toast)', (await toast(/Default saved/).count()) === 0);
await menu().catch(() => {});
if (!(await page.locator('.dq-disp').count())) await menu();
await setBtn().click();
await dlg.waitFor();
await dlg.getByRole('button', { name: 'Set as default', exact: true }).click();
await toast(/Default saved for team Engineering \(version 1\)/).waitFor();
check('Confirming saves version 1 (row created on first write)', true);
await menu().catch(() => {});
if (!(await page.locator('.dq-disp').count())) await menu();
await setBtn().click(); await dlg.waitFor();
await dlg.getByRole('button', { name: 'Set as default', exact: true }).click();
await toast(/already the default/).waitFor();
check('Repeating the same default makes no new version (idempotent)', true);

// reset reverts to the default value
if (!(await page.locator('.dq-disp').count())) await menu();
await page.getByLabel('Completed issues', { exact: true }).selectOption('30d');
await page.getByRole('button', { name: 'Reset to default' }).click();
check('Reset to default returns the option to the saved default', (await page.getByLabel('Completed issues', { exact: true }).inputValue()) === '7d');
check('Reset to default is disabled again', await page.getByRole('button', { name: 'Reset to default' }).isDisabled());

// stale version
await closeMenu();
await dev((t) => t.getByLabel('Next Set as default hits a stale version').check({ force: true }));
await menu();
await page.getByLabel('Ordering', { exact: true }).selectOption('createdAt');
await setBtn().click(); await dlg.waitFor();
await dlg.getByRole('button', { name: 'Set as default', exact: true }).click();
const err = toast(/Someone else changed this default/);
await err.waitFor();
check('Stale version: conflict toast with a Reload action, nothing saved', (await err.getByRole('button', { name: 'Reload' }).count()) === 1);
await err.getByRole('button', { name: 'Reload' }).click();
if (!(await page.locator('.dq-disp').count())) await menu();
await setBtn().click(); await dlg.waitFor();
await dlg.getByRole('button', { name: 'Set as default', exact: true }).click();
await toast(/Default saved for team Engineering \(version 3\)/).waitFor();
check('After Reload the save succeeds with the next version', true);

// offline
await closeMenu();
await dev((t) => t.getByLabel('Offline (queue writes)').check({ force: true }));
await menu();
check('Offline: the button is disabled and says "Needs a connection"', (await setBtn().isDisabled()) && (await page.locator('.dq-disp__reason').innerText()) === 'Needs a connection');
await axe('the offline footer');
await closeMenu();
await dev((t) => t.getByLabel('Offline (queue writes)').uncheck({ force: true }));

// who sees it
const absent = async (persona, path, who) => {
  await setPersona(persona); await visit(page, path); await menu();
  check(`${who}: no Set as default item (absent, not disabled)`, (await setBtn().count()) === 0 && (await page.getByText('Set as default for everyone').count()) === 0);
  check(`${who}: Reset to default is still there`, (await page.getByRole('button', { name: 'Reset to default' }).count()) === 1);
  await closeMenu();
};
const shown = async (persona, path, who) => {
  await setPersona(persona); await visit(page, path); await menu();
  check(`${who}: sees Set as default for everyone`, (await setBtn().count()) === 1);
  await closeMenu();
};
await absent('developer', '/team/ENG/issues', 'Developer (member)');
await absent('viewer', '/team/ENG/issues', 'Viewer');
await shown('dev_lead', '/team/ENG/issues', 'Developer lead on their own team');
await absent('dev_lead', '/team/SUP/issues', 'Developer lead on another team');
await shown('support_lead', '/team/SUP/issues', 'Support lead on their team');
await shown('admin', '/team/DSN/issues', 'Admin on any team');
await menu();
await setBtn().click(); await dlg.waitFor();
check('Admin dialog names team Design', /All members of team Design/.test(await dlg.innerText()));
await done();

// `npm run smoke:id-list`: the identifier-list route #/issues/<id>,<id>,... (F07c RULE-8 to RULE-10, M-FILT-3): order kept, duplicates and unknown ids omitted without a trace,
// 100 limit with an error page, single id goes to the issue page, "not saved" banner and Save as view, command menu entry, axe, keyboard.
import { boot } from './harness.mjs';
import { visit } from './lib.mjs';

const { page, check, axe, done } = await boot();
const keys = () => page.locator('[role=grid] [role=row] [role=gridcell]:first-child, [role=grid] [role=row] [role=cell]:first-child').allInnerTexts();
const shown = () => page.getByRole('status').filter({ hasText: /shown$/ }).innerText();
const hash = () => page.evaluate(() => location.hash);

await visit(page, '/issues/ENG-3,ENG-1,ENG-2');
await page.getByRole('grid', { name: 'Issues by identifier' }).waitFor();
const rows = (await page.locator('[role=grid] [role=row]').allInnerTexts()).filter((t) => /ENG-\d/.test(t)).map((t) => t.match(/ENG-\d+/)[0]);
check('Order of the input is kept', rows.join() === 'ENG-3,ENG-1,ENG-2', rows.join());
check('Footer says "3 shown" and the title "3 issues"', (await shown()) === '3 shown' && (await page.getByRole('heading', { name: '3 issues' }).count()) === 1);
check('Banner says the list is not saved, with Save as view', (await page.getByText('This list is not saved.').count()) === 1 && (await page.getByRole('button', { name: 'Save as view' }).count()) === 1);
await axe('the identifier list');

await visit(page, '/issues/ENG-2,NOPE-99,ENG-1,ENG-1,eng-2,ZZZ-5');
await page.getByRole('grid', { name: 'Issues by identifier' }).waitFor();
const body = await page.locator('#dq-main').innerText();
check('Unknown ids and duplicates are omitted: "2 shown"', (await shown()) === '2 shown', await shown());
check('Omitted identifiers appear nowhere on the page', !/NOPE|ZZZ/.test(body));
await visit(page, '/issues/NOPE-1,NOPE-2');
check('Only unknown ids: "0 shown" and a neutral empty state', (await shown()) === '0 shown' && !/NOPE/.test(await page.locator('#dq-main').innerText()));

const ids = (n) => Array.from({ length: n }, (_, i) => `ENG-${i + 1}`).join(',');
await visit(page, `/issues/${ids(100)}`);
await page.getByRole('grid', { name: 'Issues by identifier' }).waitFor();
check('Exactly 100 identifiers is accepted', (await page.getByText('Too many identifiers').count()) === 0);
await visit(page, `/issues/${ids(101)}`);
await page.getByText('Too many identifiers').first().waitFor();
check('101 identifiers shows the error page "Too many identifiers"', true);
await visit(page, `/issues/${ids(100)},ENG-1,ENG-2`);
await page.getByRole('grid', { name: 'Issues by identifier' }).waitFor();
check('The limit counts after de-duplication (100 distinct plus repeats is fine)', (await page.getByText('Too many identifiers').count()) === 0);

await visit(page, '/issues/ENG-5');
await page.waitForTimeout(300);
check('A single identifier without a comma goes to the normal issue page', (await hash()) === '#/issue/ENG-5', await hash());
await visit(page, '/issues/ENG-5,');
await page.getByRole('grid', { name: 'Issues by identifier' }).waitFor();
check('A trailing comma makes it a list', (await shown()) === '1 shown');

// save as view
await visit(page, '/issues/ENG-4,ENG-2,OPS-1');
await page.getByRole('button', { name: 'Save as view' }).focus(); await page.keyboard.press('Enter');
await page.waitForFunction(() => location.hash.startsWith('#/view/v-'));
await page.waitForTimeout(400);
check('Save as view opens a saved view with those issues', /ENG-4|ENG-2|OPS-1/.test(await page.locator('#dq-main').innerText()) && (await page.locator('#dq-main').innerText()).includes('Issues by identifier'));

// command menu
await visit(page, '/team/ENG/issues');
await page.locator('#dq-main').click({ position: { x: 5, y: 5 } });
await page.keyboard.press('Meta+k');
await page.locator('#dq-cmd-list').waitFor();
await page.getByRole('combobox', { name: /search|command/i }).first().fill('by identifier');
await page.getByRole('option', { name: /Open issues by identifier/ }).waitFor();
await page.keyboard.press('Enter');
const box = page.getByRole('textbox', { name: 'Identifiers' });
await box.waitFor();
await axe('the identifier dialog');
await page.getByRole('button', { name: 'Open', exact: true }).click();
check('Empty input shows an error and stays open', (await page.getByText(/at least one identifier/).count()) >= 1);
await box.fill('ENG-1 ENG-2,OPS-1\nENG-3');
await page.getByRole('button', { name: 'Open', exact: true }).click();
await page.waitForTimeout(300);
check('Spaces, commas and new lines are all accepted', (await hash()) === '#/issues/ENG-1,ENG-2,OPS-1,ENG-3', await hash());
await page.locator('#dq-main').click({ position: { x: 5, y: 5 } });
await page.keyboard.press('Meta+k');
await page.getByRole('combobox', { name: /search|command/i }).first().fill('by identifier');
await page.keyboard.press('Enter');
await page.getByRole('textbox', { name: 'Identifiers' }).fill('eng-7');
await page.keyboard.press('Control+Enter');
await page.waitForTimeout(300);
check('One identifier typed in the dialog opens the issue page', (await hash()) === '#/issue/ENG-7', await hash());
await done();

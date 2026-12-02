// `npm run smoke:menu`: the issue context menu inside the existing team issues list, board, peek, detail page and command menu:
// right-click and keyboard open, every submenu, number keys, multi-select labels, bulk Actions, group header, tab strip, sidebar favorites and Inbox badge, insights panel, axe on every open surface.
import net from 'node:net';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { openApp, visit } from './lib.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const free = () => new Promise((res) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => res(port)); }); });
let server, base = process.env.SMOKE_URL;
if (!base) { server = await createServer({ server: { port: await free(), host: '127.0.0.1' }, logLevel: 'error' }); await server.listen(); base = `http://127.0.0.1:${server.config.server.port}`; }
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const { page, log } = await openApp(browser, base, { persona: 'admin', plan: 'Enterprise' });
await page.addScriptTag({ path: axePath });
page.setDefaultTimeout(6000);
const results = [];
const wait = (sel, ms = 4000) => page.waitForSelector(sel, { timeout: ms }).then(() => true, () => false);
const check = (name, ok, info = '') => { results.push({ name, ok: !!ok, info }); };
const rows = () => page.locator('.dq-irow[data-issue-id]');
const items = () => page.locator('.dq-am [role=menuitem], .dq-am [role=menuitemradio], .dq-am [role=menuitemcheckbox]');
const labels = async () => (await items().allInnerTexts()).map((t) => t.split('\n')[0]);
const panels = () => page.locator('.dq-am').count();
const axe = async (name) => {
  const res = await page.evaluate(() => window.axe.run(document.querySelector('.dq-root'), { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] }));
  const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  check(`axe: 0 serious on ${name}`, bad.length === 0, bad.map((v) => `${v.id}:${v.nodes[0]?.target?.join(' ').slice(0, 80)}`).join(' | '));
};
const closeMenu = async () => { for (let i = 0; i < 4 && (await panels()) > 0; i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(120); } await page.waitForTimeout(150); };
const openRow = async (n = 0) => { await rows().nth(n).click({ button: 'right' }); await wait('.dq-am'); };
const sub = async (name) => { await page.locator('.dq-am [role=menuitem]', { hasText: new RegExp(`^${name}`) }).first().hover(); await page.waitForFunction(() => document.querySelectorAll('.dq-am').length > 1); };

await visit(page, '/team/ENG/issues');
await rows().first().waitFor();
const finish = async () => { await browser.close(); await server?.close(); results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} ${r.ok ? '' : r.info}`)); const bad = results.filter((r) => !r.ok); console.log(`${results.length - bad.length}/${results.length} passed`); process.exit(bad.length ? 1 : 0); };
process.on('uncaughtException', async (e) => { check('script error', false, String(e.message).split('\n').slice(0, 3).join(' ')); await finish(); });

// Right-click opens the menu with the spec rows
await openRow();
const top = await labels();
for (const l of ['Status', 'Priority', 'Assignee', 'Due date', 'Labels', 'Project', 'Estimate', 'Cycle', 'More properties', 'Create related', 'Mark as', 'Copy', 'Convert to', 'Make a copy...', 'Move', 'Open in', 'Favorite', 'Subscribe', 'Remind me', 'Archive', 'Delete']) check(`Row menu has ${l}`, top.includes(l), top.join(','));
check('Menu focus is in the filter box', await page.evaluate(() => document.activeElement?.matches('.dq-am input')));
await axe('the open row menu');

// Each submenu
const subs = { Status: 'Change status...', Priority: 'Change priority to...', Assignee: 'Assign to...', 'Due date': 'Set due date...', Labels: 'Change or add labels...', Project: 'Add to project...', Estimate: 'Set estimate...', Cycle: 'Move to cycle...', 'Remind me': 'Remind me...' };
for (const [name, ph] of Object.entries(subs)) {
  await sub(name);
  check(`${name} submenu opens with filter "${ph}"`, (await page.locator(`.dq-am input[placeholder="${ph}"]`).count()) === 1);
  if (['Status', 'Labels', 'Due date'].includes(name)) await axe(`${name} submenu`);
}
await sub('Due date');
check('Due date shows the natural-language hint', (await page.getByText('Try: 24h, 7 days, Feb 9').count()) === 1);
for (const r of ['Custom...', 'Tomorrow', 'End of this week', 'In one week']) check(`Due date row ${r}`, (await labels()).includes(r));
await page.keyboard.type('7 days'); await page.waitForTimeout(100);
check('Due date parser gives one resolved row', (await labels()).filter((l) => /^[A-Z][a-z]{2} \d/.test(l)).length === 1, (await labels()).join(','));
await page.keyboard.press('Enter'); await page.waitForTimeout(400);
check('Choosing a parsed date closes the menu and toasts Undo', (await panels()) === 0 && (await page.locator('.dq-toast').count()) > 0);

// Keyboard: Shift+F10 opens the menu on the active row, Right opens a submenu, Left closes it, Esc closes
await page.locator('.dq-vl').first().focus(); await page.keyboard.press('ArrowDown');
await page.keyboard.press('Shift+F10'); await wait('.dq-am');
check('Shift+F10 opens the row menu', (await panels()) === 1);
await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150);
check('ArrowRight opens the first submenu', (await panels()) === 2);
await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(150);
check('ArrowLeft closes one level', (await panels()) === 1);
await page.keyboard.press('Escape'); await page.waitForTimeout(150);
check('Esc closes the menu', (await panels()) === 0);
check('Focus returns to the list', await page.evaluate(() => !!document.activeElement?.closest('.dq-vl')));

// Single keys open the submenu on the focused row; number keys pick
await page.keyboard.press('s'); await wait('.dq-am');
check('S opens the status picker', (await page.locator('.dq-am input[placeholder="Change status..."]').count()) === 1);
await page.keyboard.press('Escape'); await page.waitForTimeout(200);
await page.keyboard.press('Shift+D'); await wait('.dq-am');
check('Shift+D opens the due date picker', (await page.locator('.dq-am input[placeholder="Set due date..."]').count()) === 1);
await page.keyboard.press('Escape'); await page.waitForTimeout(200);
await page.keyboard.press('p'); await wait('.dq-am');
await page.keyboard.press('2'); await page.waitForTimeout(400);
check('Number key 2 sets priority High and closes', (await panels()) === 0);
await page.keyboard.press('Shift+H'); await wait('.dq-am');
check('Shift+H opens Remind me', (await page.locator('.dq-am input[placeholder="Remind me..."]').count()) === 1);
await page.keyboard.press('Escape'); await page.waitForTimeout(200);
// Y chord copies, toast appears
await page.keyboard.press('y'); await page.keyboard.press('i'); await page.waitForTimeout(300);
check('Y then I copies the ID (toast)', (await page.locator('.dq-toast', { hasText: /Copied/ }).count()) > 0);
// Enter peeks, Mod+Shift+Enter opens the full page
await page.keyboard.press('Enter'); await wait('.dq-peek');
check('Enter opens the peek', (await page.locator('.dq-peek').count()) === 1);
await page.locator('.dq-peek button[aria-label^="Actions for"]').click(); await wait('.dq-am');
const peekRows = await page.locator('.dq-am [role=menuitem]', { hasText: /^Open in/ }).hover().then(() => page.waitForFunction(() => document.querySelectorAll('.dq-am').length > 1)).then(labels);
check('Open in on the peek omits Peek', peekRows.includes('New tab') && peekRows.includes('Full page') && !peekRows.includes('Peek'), peekRows.join(','));
await closeMenu(); await page.keyboard.press('Escape');

// Labels: multi-select keeps the menu open; create new label row
await openRow(1); await sub('Labels');
await page.keyboard.type('brand new label'); await page.waitForTimeout(100);
check('Labels offers Create new label for unknown text', (await labels()).some((l) => l.startsWith('Create new label: "brand new label"')));
await page.locator('.dq-am input:focus').fill(''); await page.waitForTimeout(100);
const before = await page.locator('.dq-am [role=menuitemcheckbox]').count();
await page.locator('.dq-am [role=menuitemcheckbox]').nth(2).click(); await page.waitForTimeout(300);
check('Toggling a label keeps the menu open', (await panels()) >= 2 && before > 3);
check('A checked label shows aria-checked=true', (await page.locator('.dq-am [role=menuitemcheckbox][aria-checked=true]').count()) >= 1);
await closeMenu();
check('Closing the label menu gives one Undo toast', (await page.locator('.dq-toast', { hasText: 'Labels updated' }).count()) === 1);

// Copy submenu rows, Create related, Mark as
await openRow(2); await sub('Copy');
const copyRows = await labels();
for (const l of ['Copy ID', 'Copy URL', 'Copy title', 'Copy title as link', 'Copy issue as Markdown', 'Copy everything as Markdown', 'Copy git branch name']) check(`Copy has ${l}`, copyRows.includes(l));
await sub('Create related');
const rel = await labels();
for (const l of ['Issue...', 'Sub-issue...', 'Parent issue...', 'Blocked issue...', 'Blocking issue...']) check(`Create related has ${l}`, rel.includes(l));
await sub('Mark as');
const mark = await labels();
for (const l of ['Parent of...', 'Sub-issue of...', 'Related to...', 'Blocked by...', 'Blocking...', 'Duplicate of...']) check(`Mark as has ${l}`, mark.includes(l));
await page.locator('.dq-am [role=menuitem]', { hasText: /^Blocked by/ }).click(); await wait('[role=dialog]');
check('Mark as opens the issue picker dialog', (await page.locator('[role=dialog] input[placeholder="Search issues..."]').count()) === 1);
await axe('the issue picker dialog');
await page.keyboard.press('Escape'); await page.waitForTimeout(200);

// Make a copy dialog, Move to team dialog
await openRow(2); await page.locator('.dq-am [role=menuitem]', { hasText: /^Make a copy/ }).click(); await wait('[role=dialog]');
check('Make a copy dialog has the options (cycle and sub-issues off)', (await page.getByLabel('Cycle', { exact: true }).isChecked()) === false && (await page.getByLabel('Sub-issues').isChecked()) === false);
await axe('the Make a copy dialog');
await page.keyboard.press('Escape'); await page.waitForTimeout(200);
await page.locator('.dq-vl').first().focus(); await page.keyboard.press('Shift+M'); await wait('[role=dialog]');
check('Shift+M opens Move to team with a preview', (await page.getByText(/becomes/).count()) >= 1);
await page.keyboard.press('Escape'); await page.waitForTimeout(200);

// Group header: + and menu; hover More on a row
await page.locator('.dq-irow--group').first().hover();
check('Group header has + and a menu button', (await page.locator('.dq-irow--group').first().locator('button[aria-label^="New issue in"]').count()) === 1 && (await page.locator('.dq-irow--group').first().locator('button[aria-label$="group menu"]').count()) === 1);
await rows().first().hover();
await rows().first().locator('button[aria-label^="Actions for"]').click(); await wait('.dq-am');
check('Hover More opens the same menu', (await labels()).includes('Status'));
await closeMenu();

// Bulk selection: pill, Actions menu, shorter list, tri-state labels
await rows().nth(0).locator('input[type=checkbox]').check(); await rows().nth(1).locator('input[type=checkbox]').check();
await wait('[role=toolbar][aria-label="Bulk actions"]');
await page.getByRole('button', { name: 'Actions Mod+K' }).click(); await wait('.dq-am');
check('Bulk Actions menu shows the "n issues" pill', (await page.locator('.dq-am__pill', { hasText: '2 issues' }).count()) === 1);
const bulk = await labels();
check('Bulk menu is the shorter list', bulk.includes('Status') && bulk.includes('Labels') && !bulk.includes('Make a copy...') && !bulk.includes('Create related') && !bulk.includes('Open in'), bulk.join(','));
await axe('the bulk Actions menu'); await closeMenu();
await rows().nth(0).click({ button: 'right' }); await wait('.dq-am');
check('Right-click on a selected row shows the bulk menu', (await page.locator('.dq-am__pill', { hasText: '2 issues' }).count()) === 1);
await closeMenu();
await page.keyboard.press('Meta+k'); await wait('#dq-cmd-list');
check('Mod+K with a selection shows the n issues pill', (await page.locator('.dq-cmd__pill', { hasText: '2 issues' }).count()) === 1);
check('Mod+K lists issue actions first', /Change status/.test(await page.locator('#dq-cmd-list li').first().innerText()), await page.locator('#dq-cmd-list li').first().innerText());
await page.keyboard.press('Escape'); await page.waitForTimeout(200);
await page.getByRole('button', { name: 'Cancel' }).first().click().catch(() => {});

// Display options, tab strip, insights panel, board, sidebar
await page.getByRole('button', { name: 'Display' }).click(); await wait('.dq-disp');
for (const l of ['Grouping', 'Ordering', 'Completed issues', 'Nested sub-issues']) check(`Display options has ${l}`, (await page.locator(`.dq-disp [aria-label="${l}"]`).count()) === 1);
check('Display options has property pills', (await page.locator('.dq-disp__pill').count()) >= 6);
await axe('Display options'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
check('Tab strip shows built-in and pinned view tabs', (await page.locator('[role=tablist][aria-label="Issue views"] [role=tab]').allInnerTexts()).join('|').includes('Urgent and high'));
await page.locator('[role=tab]', { hasText: 'Urgent and high' }).click({ button: 'right' }); await page.waitForTimeout(200);
check('Tab context menu offers Copy link and Favorite page', (await page.getByText('Favorite page').count()) + (await page.getByText('Remove favorite').count()) >= 1 && (await page.getByText('Copy link').count()) >= 1);
await page.keyboard.press('Escape'); await page.mouse.click(5, 5);
await visit(page, '/team/ENG/issues'); await rows().first().waitFor();
await page.locator('.dq-vl').first().focus(); await page.keyboard.press('Shift+I'); await wait('.dq-peek');
check('Shift+I opens the insights side panel of the list', (await page.locator('.dq-peek [aria-label="Measure"]').count()) === 1 && (await page.locator('.dq-peek table').count()) === 1);
check('Insights panel shows the Plus badge and the saved-with-view button', (await page.locator('.dq-peek', { hasText: 'Plus' }).count()) === 1 && (await page.getByRole('button', { name: 'Save current insight' }).count()) === 1);
await axe('the insights panel'); await page.keyboard.press('Shift+I');
await page.getByRole('button', { name: 'Display' }).click(); await wait('.dq-disp');
await page.keyboard.press('Escape');
await page.locator('button[aria-label="Board"]').first().click(); await page.waitForTimeout(600);
if (await page.locator('.dq-icard').count()) {
  await page.locator('.dq-icard').first().click({ button: 'right' }); await wait('.dq-am');
  check('Board card right-click opens the issue menu', (await labels()).includes('Status')); await closeMenu();
  check('Board column header has + and a menu', (await page.locator('.dq-board button[aria-label$="column menu"]').count()) > 0);
} else check('Board renders cards', false);
await page.locator('button[aria-label="List"]').first().click().catch(() => {});

// Detail page menu
await visit(page, '/issue/ENG-1'); await page.getByRole('button', { name: 'Issue options' }).click(); await wait('.dq-am');
const det = await labels();
check('Detail menu omits the property pickers, has page-only items', !det.includes('Status') && det.includes('Add link...') && det.includes('Due date'), det.join(','));
await axe('the detail page menu'); await closeMenu();

// Sidebar: unread badge, item menu, favorites folders, drafts
await visit(page, '/team/ENG/issues');
check('Inbox shows an unread count badge', (await page.locator('.dq-sb__badge').first().innerText().catch(() => '')) !== '');
await page.locator('.dq-sb__item', { hasText: 'Inbox' }).click({ button: 'right' }); await wait('.dq-am');
const sb = await labels();
check('Inbox item menu has Mark all as read, Badge, Visibility, Customize sidebar..., Copy link', ['Mark all as read', 'Badge', 'Visibility', 'Customize sidebar...', 'Copy link'].every((l) => sb.includes(l)), sb.join(','));
await closeMenu();
check('Favorites show a folder with a nested item', (await page.locator('.dq-sb__fold', { hasText: 'Release prep' }).count()) === 1);
await page.getByRole('button', { name: 'Create new folder' }).click(); await page.keyboard.type('Plans'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
check('Create new folder adds a folder', (await page.locator('.dq-sb__fold', { hasText: 'Plans' }).count()) === 1);
check('Drafts item has a count badge', /^3/.test(await page.locator('.dq-sb__item', { hasText: 'Drafts' }).locator('.dq-sb__badge').innerText().catch(() => '')));
await page.locator('.dq-sb__item', { hasText: 'Drafts' }).click(); await page.waitForTimeout(400);
check('Drafts route lists drafts with Resume', (await page.getByRole('button', { name: 'Resume' }).count()) === 3);
await axe('the Drafts page');

// Viewer: no property rows
const v = await openApp(browser, base, { persona: 'viewer' });
await visit(v.page, '/team/ENG/issues'); await v.page.locator('.dq-irow[data-issue-id]').first().click({ button: 'right' }); await v.page.waitForSelector('.dq-am');
const vl = (await v.page.locator('.dq-am [role=menuitem]').allInnerTexts()).map((t) => t.split('\n')[0]);
check('Viewer menu has no property or delete rows', !vl.includes('Status') && !vl.includes('Delete') && vl.includes('Copy') && vl.includes('Favorite'), vl.join(','));
const f = await openApp(browser, base, { persona: 'admin', plan: 'Free' });
await visit(f.page, '/team/ENG/issues'); await f.page.locator('.dq-irow[data-issue-id]').first().click({ button: 'right' }); await f.page.waitForSelector('.dq-am');
check('Free plan menu omits Cycle', !(await f.page.locator('.dq-am [role=menuitem]').allInnerTexts()).some((t) => t.startsWith('Cycle')));

check('No console errors or exceptions', log.errors.length === 0 && log.exceptions.length === 0, [...log.errors, ...log.exceptions].join(' | ').slice(0, 300));
await browser.close(); await server?.close();
results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} ${r.ok ? '' : r.info}`));
const bad = results.filter((r) => !r.ok);
console.log(`${results.length - bad.length}/${results.length} passed`);
process.exit(bad.length ? 1 : 0);

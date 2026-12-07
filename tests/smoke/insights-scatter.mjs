// `npm run smoke:insights-scatter`: scatterplot of a time measure with percentile markers (F08c 5, 9; M-INS-3): chart type switch and its disabled reason, percentiles over the FULL set
// (checked against an independent computation from the seed), sampling note above 2,000 points, "too few" slices, points in pages of 50, keyboard (arrows, Enter opens the peek),
// shape and dash redundancy, reduced motion, axe.
import { start, check } from './insights-lib.mjs';
import { generateSeed, NOW } from '../../src/data/seed/index.js';

const DAYS = 86400000;
const oracle = (vals, p) => { const v = [...vals].sort((a, b) => a - b); const r = p * (v.length - 1); const lo = Math.floor(r); return v[lo] + (v[Math.min(lo + 1, v.length - 1)] - v[lo]) * (r - lo); };
const SCALE = 6000;
const eng = generateSeed({ seed: 42, issueCount: SCALE }).issues.filter((i) => i.teamId === 't-eng' && i.statusCategory !== 'triage');
const ages = eng.map((i) => Math.max(0, (NOW - Date.parse(i.createdAt)) / DAYS));

const { page, axe, finish, openInsights, pane, pick } = await start({ scale: SCALE });
await openInsights();
const sw = pane().getByRole('group', { name: 'Chart type' });
const scatterBtn = sw.getByRole('button', { name: 'Scatter' });
check('Scatter is disabled for the count measure with a visible reason', (await scatterBtn.getAttribute('aria-disabled')) === 'true' && (await pane().getByText(/Scatter: needs a time measure/).count()) === 1);
await scatterBtn.click({ force: true }); await page.waitForTimeout(150);
check('A disabled chart type does nothing', (await pane().locator('.dq-scatter').count()) === 0);
await pick('Measure', 'age');
await scatterBtn.click(); await page.waitForSelector('.dq-scatter');
check('Scatter is available for a time measure and pressed after the click', (await scatterBtn.getAttribute('aria-pressed')) === 'true');
const note = (await pane().getByText(/^Showing 2,000 of/).innerText().catch(() => ''));
check('Above 2,000 points a "Showing 2,000 of N" note appears', new RegExp(`^Showing 2,000 of ${eng.length.toLocaleString('en')} issues`).test(note), `${note} (expected N=${eng.length})`);
const pts = await pane().locator('.dq-scatter path[data-pi]').count();
check('At most 2,000 points plus 50 outliers are drawn', pts >= 2000 && pts <= 2050, String(pts));
const foot = (await pane().locator('.dq-scatter__pct tfoot tr').first().innerText()).split(/\s+/).filter(Boolean);
const got = foot.slice(-8).filter((x) => x === 'd' || /^[\d.]+$/.test(x)).filter((x) => x !== 'd').map(Number);
const want = [0.25, 0.5, 0.75, 0.95].map((p) => Math.round(oracle(ages, p) * 10) / 10);
check('Overall percentiles equal the oracle over the full set (not the sample)', got.length === 4 && got.every((v, k) => Math.abs(v - want[k]) < 0.11), `${got} vs ${want}`);
check('The footer counts all issues', Number(foot[2]) === eng.length || foot.includes(String(eng.length)), foot.join(' '));
check('Each marker has a dash pattern and a text label (not colour alone)', await page.evaluate(() => { const l = [...document.querySelectorAll('.dq-scatter__all')]; return l.length === 4 && new Set(l.map((x) => x.getAttribute('stroke-dasharray') || 'solid')).size === 4 && document.querySelectorAll('.dq-scatter .dq-ichart__legend li').length >= 4; }));

check('Points are one tab stop', (await pane().locator('.dq-scatter path[tabindex="0"]').count()) === 1);
const first = pane().locator('.dq-scatter path[data-pi]').first();
await first.focus();
const label0 = await first.getAttribute('aria-label');
await page.keyboard.press('ArrowUp');
const lab1 = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
await page.keyboard.press('ArrowRight');
const lab2 = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
check('Arrow keys move between points (Up inside a slice, Right to the next slice)', lab1 && lab1 !== label0 && lab2 && lab2 !== lab1, `${label0} | ${lab1} | ${lab2}`);
check('The focused point is read out', (await pane().locator('.dq-scatter__read').innerText()).includes('Press Enter'));
const key = lab2.split(',')[0];
await page.keyboard.press('Enter'); await page.waitForTimeout(500);
check('Enter opens the issue peek', (await page.locator('.dq-peek').first().innerText()).includes(key), key);
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
if (!(await page.locator('.dq-scatter').count())) await page.getByRole('button', { name: /Insights/ }).first().click();
await page.waitForSelector('.dq-scatter');

check('Percentile table lists the points in pages of 50', (await pane().getByText(/^Points 1 to 50 of /).count()) === 1 && (await pane().locator('.dq-scatter__points tbody tr').count()) === 50);
await pane().getByRole('button', { name: 'Next 50' }).click();
check('Next 50 shows the second page', (await pane().getByText(/^Points 51 to 100 of /).count()) === 1);
check('Reduced motion is respected (no point transition)', await page.evaluate(() => getComputedStyle(document.querySelector('.dq-scatter__pt')).transitionDuration === '0s'));

await pick('Segment', 'assignee');
check('Segments use different marker shapes, named in the legend', await page.evaluate(() => { const t = document.querySelector('.dq-scatter [aria-label="Segments"]')?.innerText || ''; return /circle/.test(t) && /square/.test(t); }) && (await pane().locator('.dq-scatter path').evaluateAll((l) => new Set(l.slice(0, 400).map((p) => (p.getAttribute('d') || '')[0] + (p.getAttribute('d') || '').includes('h') + (p.getAttribute('d') || '').includes('a'))).size)) >= 2);
await pick('Segment', 'none');
await pick('Slice', 'status');
await pick('Measure', 'triage_time');
check('Triage time can be drawn as a scatterplot', (await pane().locator('.dq-scatter').count()) === 1);
await pick('Measure', 'count');
check('A non-time measure falls back to the bar chart', (await pane().locator('.dq-scatter').count()) === 0 && (await pane().locator('.dq-ichart rect').count()) > 0);
await pick('Measure', 'age'); await pane().getByRole('button', { name: 'Scatter' }).click(); await page.waitForSelector('.dq-scatter');
await axe('the scatterplot');
const small = await start();
await small.openInsights();
await small.pick('Measure', 'lead_time'); await small.pane().getByRole('button', { name: 'Scatter' }).click();
let tooFew = false;
for (const s of ['type', 'priority', 'cycle', 'project', 'label', 'assignee']) { await small.pick('Slice', s); if ((await small.pane().locator('.dq-scatter__pct td', { hasText: 'too few' }).count()) > 0) { tooFew = true; break; } }
check('A slice with fewer than 5 issues shows "too few" instead of percentiles', tooFew);
const rowsN = await small.pane().locator('.dq-scatter__pct tbody tr').count();
const fewN = await small.pane().locator('.dq-scatter__pct tbody td[colspan="4"]').count();
check('...and no marker lines are drawn for it (4 per slice that has percentiles)', tooFew && (await small.pane().locator('.dq-scatter__pct-line').count()) === 4 * (rowsN - fewN), `${rowsN} rows, ${fewN} too few`);
await finish();

// node scripts/perf.mjs <base> : 10k-issue list + board scroll smoothness (frame times while scrolling) and re-render counts of the list rows.
import { chromium } from 'playwright';
import { openApp, visit } from '../tests/smoke/lib.mjs';

const base = process.argv[2] || 'http://localhost:5392';
const browser = await chromium.launch({ channel: 'chrome' });
const { page } = await openApp(browser, base, { scale: 10000 });
await page.waitForFunction(() => document.querySelector('#dq-main'), null, { timeout: 120000 });
await page.evaluate(() => localStorage.removeItem('draqen-mock-list-prefs'));
const frames = (sel, dy, ms) => page.evaluate(([s, d, t]) => new Promise((res) => {
  const el = document.querySelector(s); const dts = []; let last = performance.now(); const end = last + t;
  const tick = (now) => { dts.push(now - last); last = now; el.scrollTop += d; if (now < end) requestAnimationFrame(tick); else res(dts.slice(2)); };
  requestAnimationFrame(tick);
}), [sel, dy, ms]);
const stat = (d) => { const s = [...d].sort((a, b) => a - b); return { frames: d.length, p50: +s[Math.floor(s.length * 0.5)].toFixed(1), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), max: +s.at(-1).toFixed(1), over20ms: d.filter((x) => x > 20).length }; };
const out = {};
const t0 = Date.now();
await visit(page, '/team/ENG/issues');
await page.waitForSelector('.dq-vl__row', { timeout: 60000 });
out.listLoadMs = Date.now() - t0;
out.listRows = await page.evaluate(() => document.querySelector('.dq-vl [aria-setsize]')?.getAttribute('aria-setsize'));
out.listDomRows = await page.locator('.dq-vl__row').count();
out.list = stat(await frames('.dq-vl', 64, 3000));
await page.evaluate(() => localStorage.setItem('draqen-mock-list-prefs', JSON.stringify({ layout: 'board' })));
await page.reload(); await page.waitForSelector('.dq-board', { timeout: 60000 }); await page.waitForTimeout(800);
const boardSel = await page.evaluate(() => { const c = [...document.querySelectorAll('.dq-board, .dq-board *')].find((e) => e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY)); return c ? `.${String(c.className).split(' ')[0]}` : null; });
out.boardScroller = boardSel;
if (boardSel) out.board = stat(await frames(boardSel, 48, 3000));
out.boardCards = await page.locator('.dq-board [draggable], .dq-board .dq-icard').count();
console.log(JSON.stringify(out, null, 1));
await browser.close();

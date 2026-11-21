// node scripts/screens-hub.mjs [baseUrl]: screenshots of the review hub (light, dark, phone, one open card) into review/screens/hub.
import { chromium } from 'playwright';
import { openApp, visit } from '../tests/smoke/lib.mjs';

const base = process.argv[2] || 'http://localhost:5173';
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const out = 'review/screens/hub';
for (const [name, theme, viewport] of [['hub-light', 'light', 'desktop'], ['hub-dark', 'dark', 'desktop'], ['hub-phone', 'light', 'phone'], ['hub-phone-dark', 'dark', 'phone']]) {
  const { ctx, page } = await openApp(browser, base, { theme, viewport });
  await visit(page, '/hub');
  await page.waitForSelector('.dq-hubpage');
  await page.screenshot({ path: `${out}/${name}.png` });
  await page.screenshot({ path: `${out}/${name}-full.png`, fullPage: false });
  if (name === 'hub-light') {
    await page.evaluate(() => document.querySelector('#hub-data')?.scrollIntoView());
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${out}/hub-data-section.png` });
    await page.evaluate(() => document.querySelector('#hub-health')?.scrollIntoView());
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${out}/hub-docs-health.png` });
  }
  await ctx.close();
}
await browser.close();
console.log('screens written to', out);

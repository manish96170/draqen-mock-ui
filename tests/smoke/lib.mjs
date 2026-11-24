import { INVENTORY } from '../../src/pages/inventory.js';

export const PARAMS = { team: 'ENG', key: 'ENG-1' };
const ID_BY_PREFIX = { '/view/': 'v-urgent', '/project/': 'p-1', '/customer/': 'c-1', '/dashboard/': 'd-sla', '/support/ticket/': 'tk-1', '/portal/ticket/': 'tk-1', '/admin/team/': 'ENG', '/settings/planned/': 'loops', '/review/': 'pr-1', '/diagram/': 'diagrams--A01-system-context' };

export const concretePath = (path) => path.replace(/:(\w+)/g, (_, k) => {
  if (PARAMS[k]) return PARAMS[k];
  const pre = Object.keys(ID_BY_PREFIX).find((x) => path.startsWith(x));
  return ID_BY_PREFIX[pre] || 'x-1';
});
export const ROUTE_LIST = INVENTORY.map((p) => ({ id: p.id, title: p.title, path: concretePath(p.path), area: p.area }));

export const PERSONA_IDS = ['admin', 'superadmin', 'developer', 'dev_lead', 'qa', 'pm', 'support_agent', 'support_lead', 'viewer', 'customer_admin', 'customer_user', 'guest'];
export const VIEWPORTS = { desktop: { width: 1440, height: 900 }, tablet: { width: 820, height: 1100 }, phone: { width: 390, height: 844 } };
const SETTINGS_KEY = 'draqen-mock-settings-v1';
const IGNORE = [/Download the React DevTools/, /favicon/, /\[vite\]/];

export async function openApp(browser, base, { persona = 'admin', plan = 'Enterprise', theme = 'light', contrast = '', viewport = 'desktop', lang = 'en', scale = 300, structure = null } = {}) {
  const ctx = await browser.newContext({ viewport: VIEWPORTS[viewport], reducedMotion: 'reduce' });
  await ctx.addInitScript(([k, v, st]) => { if (!sessionStorage.getItem('dq-init')) { window.__DQ_SEED = { [k]: JSON.stringify(v), ...(st ? { 'draqen-mock-state:v1:structure': JSON.stringify(st) } : {}) }; sessionStorage.setItem('dq-init', '1'); } },
    [SETTINGS_KEY, { persona, plan, theme, contrast, lang, scale, latency: 0 }, structure]);
  const page = await ctx.newPage();
  const log = { errors: [], warnings: [], exceptions: [], failed: [] };
  page.on('console', (m) => {
    if (IGNORE.some((r) => r.test(m.text()) || r.test(m.location().url || ''))) return;
    if (m.type() === 'error') log.errors.push(m.text().slice(0, 300));
    else if (m.type() === 'warning') log.warnings.push(m.text().slice(0, 300));
  });
  page.on('pageerror', (e) => log.exceptions.push(String(e.message).slice(0, 300)));
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) log.failed.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${base}/#/inbox`);
  await page.waitForSelector('#dq-main', { timeout: 15000 });
  return { ctx, page, log };
}

export async function visit(page, path) {
  await page.evaluate((p) => { location.hash = p; }, path);
  await page.waitForFunction(() => {
    const m = document.querySelector('#dq-main');
    return m && !m.querySelector('.dq-skel') && m.children.length > 0;
  }, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(60);
}

export const inspect = (page) => page.evaluate(() => {
  const m = document.querySelector('#dq-main');
  const text = (m?.innerText || '').trim();
  const de = document.documentElement;
  const clipped = (e) => { for (let a = e.parentElement; a && a.id !== 'dq-main'; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') return true; } return false; };
  const bad = [...document.querySelectorAll('#dq-main *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !clipped(e); });
  const wide = bad.length;
  const wideSample = bad.slice(0, 2).map((e) => `${e.tagName}.${String(e.className?.baseVal ?? e.className).slice(0, 40)}`);
  const lum = (c) => { const m = c.match(/[\d.]+/g)?.map(Number); if (!m || (m.length > 3 && m[3] === 0)) return null; return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
  const root = document.querySelector('.dq-root');
  const dark = root?.dataset.theme === 'dark';
  const blocks = [...document.querySelectorAll('#dq-main *')].filter((e) => {
    const r = e.getBoundingClientRect(); if (r.width * r.height < 12000 || e.closest('pre,code,.dq-codeblock,.dq-site,[data-keep-theme],img,svg,canvas')) return false;
    const l = lum(getComputedStyle(e).backgroundColor); return l != null && (dark ? l > 0.85 : l < 0.15);
  }).slice(0, 3).map((e) => `${e.tagName}.${String(e.className?.baseVal ?? e.className).slice(0, 40)}`);
  return {
    lock: (text.match(/Available on (\w+)/) || [])[1] || null, theme: root?.dataset.theme, themeBlocks: blocks, blank: text.length < 3, text: text.slice(0, 80), notFound: /^404|page not found|\bnot found\b/i.test(text),
    forbidden: /^403|^no access|don.t have access/i.test(text),
    crashed: /something went wrong/i.test(text),
    overflowX: de.scrollWidth > innerWidth + 1, wide, wideSample, mainOverflow: (m?.scrollWidth || 0) > (m?.clientWidth || 0) + 1,
    missing: [...(window.__dqMissingKeys || [])],
  };
});

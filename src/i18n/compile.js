import { TERMS } from './terms.js';
import en from './en.js';
import es from './es.js';
import fr from './fr.js';

/** Area catalogues: src/i18n/catalogs/<area>.js default-exports { en?, es?, fr? } key maps (glob-registered, no shared edits). */
const areas = Object.values(import.meta.glob('./catalogs/*.js', { eager: true, import: 'default' }));
const merge = (base, lang) => Object.assign({}, base, ...areas.map((a) => a[lang] || {}));
const CATALOGS = { en: merge(en, 'en'), es: merge(es, 'es'), fr: merge(fr, 'fr') };
export const LANGS = [{ id: 'en', label: 'English' }, { id: 'es', label: 'Español' }, { id: 'fr', label: 'Français' }];

/** Replace {term.<key>.<one|other>[|lower]} tokens (pre-pass, i18n-keys.md §5). */
export function applyTerms(msg, lang, overrides = {}) {
  return msg.replace(/\{term\.(\w+)\.(one|other)(\|lower)?\}/g, (_, key, num, lower) => {
    const pair = overrides[key] || TERMS[lang]?.[key] || TERMS.en[key];
    const v = pair[num === 'one' ? 0 : 1];
    return lower ? v.toLowerCase() : v;
  });
}

function braceEnd(s, i) { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}' && --d === 0) return j; } return -1; }

/** Minimal ICU: {count, plural, one {...} other {...}} and {name}. */
export function formatIcu(msg, args = {}, lang = 'en') {
  const m = /\{(\w+), plural,/.exec(msg);
  if (m) {
    const start = m.index, end = braceEnd(msg, start);
    const body = msg.slice(start + m[0].length, end);
    const cases = {};
    for (let i = 0; i < body.length;) {
      const mm = /\s*(\w+)\s*\{/.exec(body.slice(i)); if (!mm) break;
      const o = i + mm.index + mm[0].length - 1, c = braceEnd(body, o);
      cases[mm[1]] = body.slice(o + 1, c); i = c + 1;
    }
    const n = Number(args[m[1]]);
    const cat = new Intl.PluralRules(lang).select(n);
    const picked = (cases[cat] ?? cases.other ?? '').replace(/#/g, String(n));
    return formatIcu(msg.slice(0, start) + picked + msg.slice(end + 1), args, lang);
  }
  return msg.replace(/\{(\w+)\}/g, (_, k) => (args[k] ?? `{${k}}`));
}

/** Translate with fallback chain lang -> en -> key. */
export function translate(key, args, lang = 'en', overrides) {
  const raw = CATALOGS[lang]?.[key] ?? CATALOGS.en[key] ?? key;
  if (CATALOGS.en[key] === undefined && typeof window !== 'undefined') (window.__dqMissingKeys ||= new Set()).add(key);
  return formatIcu(applyTerms(raw, lang, overrides), args, lang);
}

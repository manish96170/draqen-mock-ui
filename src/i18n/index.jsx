import { createContext, useContext, useCallback, useMemo } from 'react';
import { translate, applyTerms, LANGS } from './compile.js';

export { LANGS, translate };
const I18nContext = createContext({ lang: 'en', overrides: {} });

export function I18nProvider({ lang = 'en', overrides, children }) {
  const v = useMemo(() => ({ lang, overrides }), [lang, overrides]);
  return <I18nContext.Provider value={v}>{children}</I18nContext.Provider>;
}

/** `const t = useT(); t('nav.inbox')`; `term('issue', true)` gives the plural token value. */
export function useT() {
  const { lang, overrides } = useContext(I18nContext);
  const t = useCallback((key, args) => translate(key, args, lang, overrides), [lang, overrides]);
  const term = useCallback((key, plural) => applyTerms(`{term.${key}.${plural ? 'other' : 'one'}}`, lang, overrides), [lang, overrides]);
  return Object.assign(t, { term, lang });
}

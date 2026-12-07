import { useEffect, useMemo, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { getStore } from '../store/index.js';
import { bootstrapData } from '../store/thunks.js';
import { RouterProvider } from '../router/index.jsx';
import { I18nProvider, translate } from '../i18n/index.jsx';
import { UiKitRoot } from '../ui-kit/UiKitRoot.jsx';
import { KIT_LABELS } from '../ui-kit/_core/labels.jsx';
import { ToastProvider } from '../ui-kit/Toast/index.jsx';
import { brandingVars } from '../tokens/branding.js';
import { makeCapabilities } from '../personas/index.js';
import { KeymapProvider } from '../keymap/KeymapProvider.jsx';
import { CommandProvider } from './commands.jsx';
import { IssueActionsProvider } from '../actions/IssueActionsProvider.jsx';
import { Shell } from './Shell.jsx';
import { TimersHost } from '../timers/TimersHost.jsx';
import { PREF_DEFAULTS } from '../store/usePrefs.js';
import '../tokens/tokens.css';
import '../tokens/prefs.css';

const prefClasses = (p) => [`pref-font-${p.fontSize}`, p.pointerCursor && 'pref-pointer', p.underlineLinks && 'pref-underline', p.reduceMotion && 'pref-reduce-motion', p.largerTargets && 'pref-targets', `pref-ring-${p.focusRing}`].filter(Boolean).join(' ');

/** Effective theme: the review-toolbar/command theme, or the OS scheme when the user pref is "system". */
function useTheme(theme, mode) {
  const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  const [os, setOs] = useState(mq?.matches ? 'dark' : 'light');
  useEffect(() => { const on = (e) => setOs(e.matches ? 'dark' : 'light'); mq?.addEventListener('change', on); return () => mq?.removeEventListener('change', on); }, [mq]);
  return mode === 'system' ? os : theme;
}

function Inner() {
  const dispatch = useDispatch();
  const s = useSelector((st) => st.settings);
  const [hint, setHint] = useState(null);
  const theme = useTheme(s.theme, s.prefs.themeMode);
  const caps = useMemo(() => makeCapabilities(s.persona, s.plan), [s.persona, s.plan]);
  const labels = useMemo(() => Object.fromEntries(Object.keys(KIT_LABELS).map((k) => [k, translate(`kit.${k}`, {}, s.lang, s.termOverrides)])), [s.lang, s.termOverrides]);
  useEffect(() => { dispatch(bootstrapData()); }, [dispatch]);
  useEffect(() => {
    const host = document.querySelector('draqen-app');
    host?.toggleAttribute('fullscreen', s.mode === 'fullscreen');
    host?.dispatchEvent(new CustomEvent('draqen:mode', { detail: { mode: s.mode }, bubbles: true, composed: true }));
  }, [s.mode]);
  return (
    <I18nProvider lang={s.lang} overrides={s.termOverrides}>
      <UiKitRoot theme={theme} density={s.density} contrast={s.contrast} vars={brandingVars(s.accent)} capabilities={caps} labels={labels}
        className={`${s.mode === 'fullscreen' ? 'is-fullscreen' : ''} ${prefClasses({ ...PREF_DEFAULTS, ...s.prefs })}`} dir={s.lang === 'ar' ? 'rtl' : 'ltr'}>
        <ToastProvider undoLabel={translate('toast.undo', {}, s.lang)}>
          <KeymapProvider onHint={setHint}><CommandProvider><IssueActionsProvider><TimersHost><Shell hint={hint} /></TimersHost></IssueActionsProvider></CommandProvider></KeymapProvider>
        </ToastProvider>
      </UiKitRoot>
    </I18nProvider>
  );
}

/** Whole application tree (store + router + providers + shell). */
export function AppRoot() {
  return <Provider store={getStore()}><RouterProvider><Inner /></RouterProvider></Provider>;
}

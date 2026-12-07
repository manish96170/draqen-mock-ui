import { createSlice } from '@reduxjs/toolkit';
import { kv } from './kv.js';
import { RT_DEFAULTS } from '../realtime/policy.js';
import { PERSONAS } from '../personas/personas.js';
import { PLANS } from '../personas/plans.js';

const KEY = 'draqen-mock-settings-v1';
const DEFAULTS = {
  persona: 'admin', plan: 'Enterprise', theme: 'light', density: 'compact', contrast: '', lang: 'en', mode: 'embedded', latency: 30, scale: 300,
  accent: '', termOverrides: {}, prefs: {}, offline: false, staleDefault: false, workspaceState: 'active', realtime: RT_DEFAULTS, sidebar: { order: [], hidden: [], pinned: ['team-ENG-issues'], collapsed: [], width: 244, rail: false },
};

export const saveSettings = (s) => { try { kv.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } };

/** `/?persona=support_agent&plan=Pro#/` pre-selects persona and plan (used by the Review hub shortcuts); unknown values are ignored. The params are saved and removed from the URL. */
const fromUrl = () => {
  if (typeof location === 'undefined') return {};
  const q = new URLSearchParams(location.search);
  const persona = PERSONAS.find((p) => p.id === q.get('persona'))?.id, plan = PLANS.find((p) => p === q.get('plan'));
  if (q.has('persona') || q.has('plan')) { q.delete('persona'); q.delete('plan'); history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${location.hash}`); }
  return { ...(persona && { persona }), ...(plan && { plan }) };
};
const load = () => {
  try {
    const over = fromUrl();
    const s = { ...DEFAULTS, ...JSON.parse(kv.getItem(KEY) || '{}'), ...over };
    if (Object.keys(over).length) saveSettings(s);
    return s;
  } catch { return DEFAULTS; }
};

export const settingsSlice = createSlice({
  name: 'settings', initialState: load,
  reducers: {
    set: (s, { payload }) => {
      Object.assign(s, payload);
      if (payload.theme && !payload.prefs && s.prefs.themeMode === 'system') s.prefs = { ...s.prefs, themeMode: payload.theme }; // an explicit theme choice leaves "system" mode
    },
    setSidebar: (s, { payload }) => { s.sidebar = { ...s.sidebar, ...payload }; },
    resetSidebar: (s) => { s.sidebar = DEFAULTS.sidebar; },
  },
});

export const uiSlice = createSlice({
  name: 'ui', initialState: { status: 'idle', peekIssueId: null, commandOpen: false, helpOpen: false, dataMs: 0, outbox: [], createOpen: false, createPrefill: null, createTemplates: false },
  reducers: { patch: (s, { payload }) => Object.assign(s, payload) },
});

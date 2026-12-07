import { lazy, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { settingsActions } from '../store/index.js';
import { bootstrapData } from '../store/thunks.js';
import { simulateRemoteEdit } from '../store/outbox.js';
import { session } from '../mock-api/index.js';
import { Select } from '../ui-kit/Select/index.jsx';
import { useHostConfig } from '../shell/hostConfig.js';
import { useStructure } from '../store/structure.js';
import { Switch } from '../ui-kit/Switch/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { FormField } from '../ui-kit/FormField/index.jsx';
import { PERSONAS, PLANS } from './index.js';
import { useT } from '../i18n/index.jsx';
import { LANGS } from '../i18n/index.jsx';

const RealtimeDev = lazy(() => import('../realtime/DevSection.jsx'));
const AiDev = lazy(() => import('../aifilter/DevSection.jsx'));
const TimersDev = lazy(() => import('../timers/DevSection.jsx'));
const opts = (a) => a.map((x) => ({ id: x.id || x, label: x.label || x }));

/** Body of the floating review toolbar (lazy-loaded when first opened): persona, plan, theme, density, language, mode, latency, scale. */
export default function DevPanel({ onClose }) {
  const t = useT();
  const dispatch = useDispatch();
  const s = useSelector((st) => st.settings);
  const status = useSelector((st) => st.ui);
  const [host, setHost] = useHostConfig();
  const structure = useStructure();
  const set = (p) => dispatch(settingsActions.set(p));
  const rescale = (scale) => { set({ scale: Number(scale) }); setTimeout(() => dispatch(bootstrapData({ reset: true })), 0); };
  return (
    <aside className="dq-dev" aria-label={t('shell.devtoolbar')}>
      <div className="dq-dev__head"><strong>Review toolbar</strong><IconButton icon="x" size="sm" label={t('shell.devtoolbar.close')} onClick={onClose} /></div>
      <div className="dq-dev__grid">
        <FormField label="Persona"><Select value={s.persona} onChange={(v) => set({ persona: v })} options={opts(PERSONAS)} /></FormField>
        <FormField label="Plan"><Select value={s.plan} onChange={(v) => set({ plan: v })} options={opts(PLANS)} /></FormField>
        <FormField label="Theme"><Select value={s.theme} onChange={(v) => set({ theme: v })} options={opts(['light', 'dark'])} /></FormField>
        <FormField label="Density"><Select value={s.density} onChange={(v) => set({ density: v })} options={opts(['compact', 'comfortable'])} /></FormField>
        <FormField label="Language"><Select value={s.lang} onChange={(v) => set({ lang: v })} options={opts(LANGS)} /></FormField>
        <FormField label="Mode"><Select value={s.mode} onChange={(v) => set({ mode: v })} options={opts(['embedded', 'fullscreen'])} /></FormField>
        <FormField label="Issues"><Select value={String(s.scale)} onChange={rescale} options={opts(['300', '1000', '10000'])} /></FormField>
        <FormField label={`Latency ${s.latency}ms`}><input type="range" min="0" max="80" value={s.latency} aria-label="Latency" onChange={(e) => set({ latency: Number(e.target.value) })} /></FormField>
      </div>
      <Button size="sm" icon="star" onClick={() => window.open('/hub/', '_blank', 'noopener')}>Review hub (new tab)</Button>
      <Switch checked={s.contrast === 'more'} onChange={(v) => set({ contrast: v ? 'more' : '' })} label="High contrast" />
      <Switch checked={!!s.accent} onChange={(v) => set({ accent: v ? '#0DA5C2' : '' })} label="Branding accent (teal)" />
      <Switch checked={!!s.termOverrides.issue} onChange={(v) => set({ termOverrides: v ? { issue: ['Ticket', 'Tickets'] } : {} })} label='Rename "Issue" to "Ticket"' />
      <Switch checked={false} onChange={() => { session.failNext = true; }} label="Fail next request" />
      <Switch checked={s.offline} onChange={(v) => set({ offline: v })} label="Offline (queue writes)" />
      <Switch checked={!!s.staleDefault} onChange={(v) => set({ staleDefault: v })} label="Next Set as default hits a stale version" />
      <Switch checked={s.workspaceState === 'banned'} onChange={(v) => set({ workspaceState: v ? 'banned' : 'active' })} label="workspace_state = banned" />
      <Switch checked={s.workspaceState === 'empty'} onChange={(v) => set({ workspaceState: v ? 'empty' : 'active' })} label="Empty workspace (onboarding)" />
      <Switch checked={structure.s.settings.initiativesEnabled} onChange={(v) => structure.setting({ initiativesEnabled: v })} label="Workspace: initiatives (planning.initiatives_enabled)" />
      <Switch checked={host.helpLinks} onChange={(v) => setHost({ ...host, helpLinks: v })} label="Host: help links (docs, contact, status)" />
      <Switch checked={host.downloadApp} onChange={(v) => setHost({ ...host, downloadApp: v })} label="Host: download app link" />
      <Switch checked={host.issueInsights !== false} onChange={(v) => setHost({ ...host, issueInsights: v })} label="Flag: view insights panel (features.issueInsights)" />
      <Switch checked={host.facetsSidePanel !== false} onChange={(v) => setHost({ ...host, facetsSidePanel: v })} label="Setting: facet tabs in the view side panel (views.facets.side_panel)" />
      <Switch checked={host.facetsInsights !== false} onChange={(v) => setHost({ ...host, facetsInsights: v })} label="Setting: facet tabs in the Insights panel (views.facets.insights_panel)" />
      <Switch checked={!!host.desktopLinkTemplate} onChange={(v) => setHost({ ...host, desktopLinkTemplate: v ? 'draqen-desktop://issue/{key}' : '' })} label="Host: desktop app deep link (Open in)" />
      <Switch checked={host.workspaces > 1} onChange={(v) => setHost({ ...host, workspaces: v ? 3 : 1 })} label="Host: several workspaces" />
      <Suspense fallback={null}><RealtimeDev /><AiDev /><TimersDev /></Suspense>
      <Button size="sm" onClick={() => dispatch(simulateRemoteEdit())}>Remote edit of a queued issue</Button>
      <div className="dq-dev__foot"><Button size="sm" onClick={() => dispatch(bootstrapData({ reset: true }))}>Reset data</Button><span>{status.status} · {status.dataMs}ms</span></div>
    </aside>
  );
}

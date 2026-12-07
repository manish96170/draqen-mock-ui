import { lazy, Suspense, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Routes, useRouter, useNavigate } from '../router/index.jsx';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { sel, settingsActions, uiActions } from '../store/index.js';
import { personaById } from '../personas/index.js';
import { useAction, useKeyScope, useKeymap } from '../keymap/KeymapProvider.jsx';
import { DevToolbar } from '../personas/DevToolbar.jsx';
import { Sidebar } from './Sidebar.jsx';
import { TopBar } from './TopBar.jsx';
import { LazyOverlay } from './lazyOverlays.jsx';
import { ROUTES } from './routes.jsx';
import { useCommands } from './commands.jsx';
import { buildGlobalCommands } from './globalCommands.js';
import { BottomTabBar } from '../ui-kit/BottomTabBar/index.jsx';
import { ErrorBoundary, NotFoundScreen, BannedScreen } from './SystemScreens.jsx';
import { OfflineBanner, useOutboxSync } from './SystemChrome.jsx';
import { useBreakpoint } from './useBreakpoint.js';
import { binding } from '../keymap/shortcuts.js';
import { useT } from '../i18n/index.jsx';
import { pinnedItems, buildSections, applyLayout } from './navModel.js';
import { hostSignOut } from './hostConfig.js';
import { useInitiativesEnabled } from '../store/structure.js';
import { IdListDialog } from './IdListDialog.jsx';
import './shell.css';
import './responsive.css';

const NAV = { 'nav.settings': '/settings', 'nav.plan': '/plan', 'nav.billing': '/billing', 'nav.instance': '/instance', 'nav.inbox': '/inbox', 'nav.my': '/my-issues', 'nav.triage': '/triage', 'nav.cycles': '/team/ENG/cycles', 'nav.projects': '/projects', 'nav.views': '/views',
  'nav.dashboards': '/dashboards', 'nav.roadmap': '/roadmap', 'nav.reviews': '/reviews', 'nav.customers': '/customers', 'nav.kb': '/kb', 'nav.queue': '/support/queue', 'nav.docs': '/docs',
  'nav.active': '/team/ENG/issues?view=active', 'nav.backlog': '/team/ENG/issues?view=backlog' };

const CUSTOMER_NAV = { 'nav.my': '/portal/tickets', 'nav.kb': '/portal/kb' };

/** Navigation chords; the customer shell only answers G M (my tickets) and G K (knowledge base). */
function useNavActions(nav, customer) {
  for (const [action, to] of Object.entries(NAV)) useAction(action, () => { const dest = customer ? CUSTOMER_NAV[action] : to; if (dest) nav(dest); }); // eslint-disable-line react-hooks/rules-of-hooks
}

const RealtimeBridge = lazy(() => import('../realtime/Bridge.jsx').then((m) => ({ default: m.RealtimeBridge })));

export function Shell({ hint }) {
  const dispatch = useDispatch();
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const { path } = useRouter();
  const ref = useRef(null);
  const settings = useSelector((s) => s.settings);
  const teams = useSelector(sel.teams.selectAll);
  const { commandOpen, helpOpen, createOpen, createPrefill, createTemplates, idListOpen } = useSelector((s) => s.ui);
  const persona = personaById(settings.persona);
  const customer = persona.kind !== 'staff';
  useKeyScope('global');
  const bp = useBreakpoint(ref);
  useOutboxSync();
  binding.overrides = settings.prefs.shortcuts || {};
  binding.singleKeys = settings.prefs.singleKeys !== false;

  useEffect(() => { if (path === '/') nav(settings.workspaceState === 'empty' && persona.kind === 'staff' ? '/onboarding' : persona.kind === 'staff' ? '/team/ENG/issues' : '/portal/tickets', { replace: true }); }, [path, persona.kind, nav, settings.workspaceState]);
  const ui = (p) => dispatch(uiActions.patch(p));
  const setCreateOpen = (v, extra = {}) => ui({ createOpen: v, createPrefill: null, createTemplates: false, ...extra });
  useAction('cmd.open', () => ui({ commandOpen: !commandOpen }));
  useAction('help.open', () => ui({ helpOpen: true }));
  useAction('idlist.open', () => ui({ idListOpen: true }));
  useAction('issue.create', () => persona.perms.includes('issue.create') && setCreateOpen(true));
  useAction('issue.createTemplate', () => persona.perms.includes('issue.create') && setCreateOpen(true, { createTemplates: true }));
  useAction('mode.toggle', () => dispatch(settingsActions.set({ mode: settings.mode === 'fullscreen' ? 'embedded' : 'fullscreen' })));
  useAction('undo', () => toast.undoLast());
  useAction('review.open', () => persona.perms.includes('review.view') && ui({ commandOpen: true }));
  useAction('search.open', () => ui({ commandOpen: true }));
  useAction('ui.escape', () => {
    const open = ref.current?.getRootNode?.().querySelector?.('.dq-layers [aria-modal]');
    if (!open && settings.mode === 'fullscreen') dispatch(settingsActions.set({ mode: 'embedded' }));
  });
  useNavActions(nav, customer);

  const initiatives = useInitiativesEnabled();
  const km = useKeymap();
  useCommands(buildGlobalCommands({ nav, dispatch, set: settingsActions.set, settings, run: km.run, teams, customer, t, initiatives, signOut: () => { hostSignOut(); toast.push({ title: t('wsmenu.signed_out') }); } }), [settings.theme, settings.density, settings.contrast, settings.mode, teams.length, customer, t, initiatives]);

  const favorites = pinnedItems(applyLayout(buildSections({ teams, memberTeamIds: teams.map((t) => t.id), kind: 'staff', initiatives }), settings.sidebar), settings.sidebar).map((i) => ({ id: i.id, label: i.label || i.id, to: i.to, run: () => nav(i.to) }));
  const tabs = customer ? [
    { id: 'tickets', label: t('nav.my_tickets'), icon: 'inbox', href: '#/portal/tickets', active: path === '/portal/tickets' || path.startsWith('/portal/ticket/') },
    { id: 'new', label: t('nav.new_ticket'), icon: 'plus', href: '#/portal/new', active: path === '/portal/new' },
    { id: 'kb', label: t('nav.kb'), icon: 'book', href: '#/portal/kb', active: path === '/portal/kb' },
    { id: 'more', label: t('nav.more'), icon: 'more', onClick: () => ui({ commandOpen: true }) },
  ] : [
    { id: 'issues', label: t('nav.issues'), icon: 'list', href: '#/team/ENG/issues', active: path.includes('/issues') || path.startsWith('/issue/') },
    { id: 'inbox', label: t('nav.inbox'), icon: 'inbox', href: '#/inbox', active: path === '/inbox' },
    ...(persona.perms.includes('issue.create') ? [{ id: 'create', label: t('create.new_issue'), icon: 'plus', onClick: () => setCreateOpen(true) }] : []),
    { id: 'my', label: t('nav.my_issues'), icon: 'user', href: '#/my-issues', active: path === '/my-issues' },
    { id: 'more', label: t('nav.more'), icon: 'more', onClick: () => ui({ commandOpen: true }) },
  ];
  return (
    <div className={`dq-shell dq-shell--${bp}`} ref={ref} tabIndex={-1}>
      <Sidebar onCreate={() => setCreateOpen(true)} forceRail={bp === 'tablet'} />
      <div className="dq-shell__main">
        <TopBar customer={customer} onCommand={() => ui({ commandOpen: true })} onHelp={() => ui({ helpOpen: true })} />
        <OfflineBanner />
        <main id="dq-main" className="dq-shell__content">
          {settings.workspaceState === 'banned' ? <BannedScreen /> : <ErrorBoundary resetKey={path}><Routes routes={ROUTES} fallback={<NotFoundScreen />} /></ErrorBoundary>}
        </main>
        <BottomTabBar items={tabs} />
      </div>
      <LazyOverlay name="command" open={commandOpen} onClose={() => ui({ commandOpen: false })} favorites={favorites.map((f) => ({ ...f, run: () => nav(f.to) }))} />
      <LazyOverlay name="help" open={helpOpen} onClose={() => ui({ helpOpen: false })} />
      {!customer && <LazyOverlay name="create" open={createOpen} onClose={() => setCreateOpen(false)} defaultTeamKey={path.split('/')[2]} prefill={createPrefill} openTemplates={createTemplates} />}
      {!customer && <IdListDialog open={!!idListOpen} onClose={() => ui({ idListOpen: false })} />}
      {hint && <div className="dq-shell__hint" role="status">{hint}</div>}
      <Suspense fallback={null}><RealtimeBridge /></Suspense>
      <DevToolbar />
    </div>
  );
}

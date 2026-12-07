import { PAGES } from '../pages/index.js';

/** Static command list (navigation + preferences). Handlers are injected by Shell; the customer shell only gets portal pages and preferences. */
export function buildGlobalCommands({ nav, dispatch, set, settings, run, teams, customer, t, signOut, initiatives = false }) {
  const go = t('cmd.group.go'), act = t('cmd.group.actions'), pref = t('cmd.group.prefs');
  const goto = PAGES.filter((p) => !p.path.includes(':') && p.id !== 'design-map' && p.id !== 'hub' && (!customer || p.kind === 'customer' || p.open) && (p.flag !== 'initiatives' || initiatives)).map((p) => ({
    id: `go-${p.id}`, label: p.title, group: go, perm: p.perm, feature: p.feature, run: () => nav(p.path), keywords: p.area,
  }));
  const teamGoto = customer ? [] : teams.map((x) => ({ id: `team-${x.key}`, label: t('cmd.team_issues', { name: x.name }), group: go, run: () => nav(`/team/${x.key}/issues`) }));
  const dark = settings.theme === 'dark';
  const staff = customer ? [] : [
    { id: 'create', label: t('cmd.create'), group: act, shortcut: 'C', perm: 'issue.create', run: () => run('issue.create') },
    { id: 'create-template', label: t('cmd.create_template'), group: act, shortcut: 'Alt+C', perm: 'issue.create', run: () => run('issue.createTemplate') },
    { id: 'open-by-id', label: 'Open issues by identifier', group: act, keywords: 'identifier key keys list ids paste comma', perm: 'issue.view', run: () => run('idlist.open') },
    { id: 'resume-draft', label: t('cmd.resume_draft'), group: act, perm: 'issue.create', run: () => run('issue.create') },
  ];
  return [
    ...staff,
    { id: 'logout', label: t('wsmenu.logout'), group: act, keywords: 'sign out log out host session', run: () => signOut?.() },
    { id: 'help', label: t('cmd.help'), group: act, shortcut: 'Mod+/', run: () => run('help.open') },
    { id: 'theme', label: t(dark ? 'cmd.theme_light' : 'cmd.theme_dark'), group: pref, run: () => dispatch(set({ theme: dark ? 'light' : 'dark' })) },
    { id: 'density', label: t('cmd.density', { to: t(settings.density === 'compact' ? 'cmd.comfortable' : 'cmd.compact') }), group: pref, run: () => dispatch(set({ density: settings.density === 'compact' ? 'comfortable' : 'compact' })) },
    ...['en', 'es', 'fr'].map((l) => ({ id: `lang-${l}`, label: t('cmd.language', { lang: l }), group: pref, run: () => dispatch(set({ lang: l })) })),
    { id: 'fullscreen', label: t('cmd.fullscreen'), group: pref, shortcut: 'G F', run: () => run('mode.toggle') },
    { id: 'contrast', label: t(settings.contrast ? 'cmd.contrast_off' : 'cmd.contrast_on'), group: pref, run: () => dispatch(set({ contrast: settings.contrast ? '' : 'more' })) },
    { id: 'go-hub', label: 'Go to Review hub', group: go, keywords: 'go hub review design docs artifacts', run: () => nav('/hub') },
    { id: 'go-hub-tab', label: 'Review hub in a new tab', group: go, keywords: 'go hub /hub/ bookmark', run: () => window.open('/hub/', '_blank', 'noopener') },
    { id: 'go-catalog', label: 'Component catalogue', group: go, keywords: 'ladle storybook ui kit', run: () => window.open('/catalog/', '_blank', 'noopener') },
    ...teamGoto, ...goto,
  ];
}

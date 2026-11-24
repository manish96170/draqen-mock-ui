import { usePersistentState } from '../store/usePersistentState.js';

/**
 * Host-provided shell configuration (docs/ui/shell.md "Menus"): every link is off or hidden until the host sets it.
 * The review toolbar switches below stand in for the embed `features` object.
 */
export const HOST_DEFAULT = { helpLinks: false, downloadApp: false, workspaces: 1 };

/** help.*_url settings in registry order; the URLs are placeholders a host would supply. */
export const HELP_LINKS = [
  { id: 'docs', setting: 'help.docs_url', labelKey: 'help.docs', url: 'https://docs.example.org/draqen' },
  { id: 'contact', setting: 'help.contact_url', labelKey: 'help.contact', url: 'https://support.example.org/contact' },
  { id: 'community', setting: 'help.community_url', labelKey: 'help.community', url: 'https://community.example.org' },
  { id: 'status', setting: 'help.status_url', labelKey: 'help.status', url: 'https://status.example.org' },
  { id: 'changelog', setting: 'help.changelog_url', labelKey: 'help.whats_new', url: 'https://docs.example.org/draqen/changelog' },
];

export const OTHER_WORKSPACES = [{ id: 'ws-2', name: 'Acme Support' }, { id: 'ws-3', name: 'Acme Labs' }];

export const useHostConfig = () => usePersistentState('host', HOST_DEFAULT);

/** Help links the host configured (none by default). */
export const helpLinks = (host) => (host.helpLinks ? HELP_LINKS : []);

const open = (url) => window.open(url, '_blank', 'noopener,noreferrer');

/** Simulated host sign-out: the real shell only raises `draqen:sign-out` and the host ends the session (F26 UserMenu, D-F26-5). */
export const hostSignOut = () => window.dispatchEvent(new CustomEvent('draqen:sign-out'));

/** @returns {import('../ui-kit/Menu/index.jsx').MenuItem[]} workspace menu (docs/ui/shell.md). */
export function workspaceMenuItems({ t, host, can, go, onSwitch, onSignOut }) {
  return [
    { id: 'settings', label: t('wsmenu.settings'), icon: 'settings', shortcut: 'G S', onSelect: () => go('/settings') },
    ...(can('admin.access') ? [{ id: 'members', label: t('wsmenu.members'), icon: 'users', onSelect: () => go('/admin/members') }] : []),
    ...(host.workspaces > 1 ? [{ id: 'switch', label: t('wsmenu.switch'), icon: 'building', shortcut: 'O W', onSelect: onSwitch }] : []),
    { id: 'sep', separator: true },
    { id: 'logout', label: t('wsmenu.logout'), onSelect: onSignOut },
  ];
}

/** Help menu: shortcuts always; Download apps and the links only when the host set them (one Download apps entry, no workspace-menu twin). */
export function helpMenuItems({ t, host, onShortcuts }) {
  const links = helpLinks(host).map((l) => ({ id: l.id, label: t(l.labelKey), icon: 'link', onSelect: () => open(l.url) }));
  const download = host.downloadApp ? [{ id: 'download', label: t('help.download'), icon: 'import', onSelect: () => open('https://downloads.example.org/draqen') }] : [];
  const rest = [...download, ...links];
  return [{ id: 'shortcuts', label: t('help.shortcuts'), icon: 'terminal', shortcut: 'Mod+/', onSelect: onShortcuts }, ...(rest.length ? [{ id: 'sep', separator: true }, ...rest] : [])];
}

/** User menu: profile, preferences, theme, language, sign out via the host. */
export function userMenuItems({ t, go, theme, lang, onTheme, onLang, onSignOut, staff = true }) {
  return [
    ...(staff ? [{ id: 'profile', label: t('usermenu.profile'), icon: 'user', onSelect: () => go('/preferences/account') },
      { id: 'prefs', label: t('usermenu.preferences'), icon: 'settings', onSelect: () => go('/preferences') }] : []),
    { id: 'theme', label: t(theme === 'dark' ? 'cmd.theme_light' : 'cmd.theme_dark'), onSelect: onTheme },
    { id: 'sep', separator: true },
    ...['en', 'es', 'fr'].map((l) => ({ id: `lang-${l}`, label: `${t('usermenu.language')}: ${l}${l === lang ? ' \u2713' : ''}`, onSelect: () => onLang(l) })),
    { id: 'sep2', separator: true },
    { id: 'logout', label: t('wsmenu.logout'), onSelect: onSignOut },
  ];
}

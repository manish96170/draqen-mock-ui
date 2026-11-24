import { describe, it, expect } from 'vitest';
import { HOST_DEFAULT, HELP_LINKS, helpLinks, workspaceMenuItems, helpMenuItems, userMenuItems } from './hostConfig.js';
import { SHORTCUTS } from '../keymap/shortcuts.js';

const t = (k) => k;
const base = { t, can: () => true, go: () => {}, onSwitch: () => {}, onSignOut: () => {} };
const ids = (items) => items.filter((i) => !i.separator).map((i) => i.id);

describe('workspace menu', () => {
  it('shows settings, members and log out by default; download app and switch workspace are hidden', () => {
    expect(ids(workspaceMenuItems({ ...base, host: HOST_DEFAULT }))).toEqual(['settings', 'members', 'logout']);
  });
  it('shows switch workspace only when the host has 2+ workspaces; Download apps is never in this menu', () => {
    expect(ids(workspaceMenuItems({ ...base, host: { ...HOST_DEFAULT, downloadApp: true, workspaces: 1 } }))).toEqual(['settings', 'members', 'logout']);
    expect(ids(workspaceMenuItems({ ...base, host: { ...HOST_DEFAULT, workspaces: 3 } }))).toEqual(['settings', 'members', 'switch', 'logout']);
  });
  it('hides the members entry without admin.access and navigates to settings', () => {
    let to = '';
    const items = workspaceMenuItems({ ...base, can: () => false, go: (p) => { to = p; }, host: HOST_DEFAULT });
    expect(ids(items)).toEqual(['settings', 'logout']);
    items[0].onSelect();
    expect(to).toBe('/settings');
  });
  it('advertises the chords that the keymap binds', () => {
    const items = workspaceMenuItems({ ...base, host: { ...HOST_DEFAULT, workspaces: 2 } });
    const keys = Object.fromEntries(SHORTCUTS.map((s) => [s.action, s.keys]));
    expect(keys['nav.settings']).toBe('g s'); expect(items.find((i) => i.id === 'settings').shortcut).toBe('G S');
    expect(keys['workspace.switch']).toBe('o w'); expect(items.find((i) => i.id === 'switch').shortcut).toBe('O W');
  });
  it('has no keyboard binding for log out (Alt+Shift+letter is forbidden; command menu only)', () => {
    expect(SHORTCUTS.some((s) => /logout|signout/i.test(s.action))).toBe(false);
    expect(workspaceMenuItems({ ...base, host: HOST_DEFAULT }).find((i) => i.id === 'logout').shortcut).toBeUndefined();
  });
});

describe('help menu', () => {
  it('has no vendor links by default: only keyboard shortcuts', () => {
    expect(helpLinks(HOST_DEFAULT)).toEqual([]);
    expect(ids(helpMenuItems({ t, host: HOST_DEFAULT, onShortcuts: () => {} }))).toEqual(['shortcuts']);
  });
  it('has one Download apps entry, only when the host enables it', () => {
    expect(ids(helpMenuItems({ t, host: { ...HOST_DEFAULT, downloadApp: true }, onShortcuts: () => {} }))).toEqual(['shortcuts', 'download']);
  });
  it('lists the five host links after the shortcuts entry when the host set them', () => {
    expect(ids(helpMenuItems({ t, host: { ...HOST_DEFAULT, helpLinks: true }, onShortcuts: () => {} }))).toEqual(['shortcuts', 'docs', 'contact', 'community', 'status', 'changelog']);
    expect(HELP_LINKS.map((l) => l.setting)).toEqual(['help.docs_url', 'help.contact_url', 'help.community_url', 'help.status_url', 'help.changelog_url']);
  });
});

describe('user menu', () => {
  it('has profile, preferences, theme, three languages and log out', () => {
    const items = userMenuItems({ t, go: () => {}, theme: 'light', lang: 'es', onTheme: () => {}, onLang: () => {}, onSignOut: () => {} });
    expect(ids(items)).toEqual(['profile', 'prefs', 'theme', 'lang-en', 'lang-es', 'lang-fr', 'logout']);
    expect(items.find((i) => i.id === 'lang-es').label).toContain('\u2713');
  });
  it('omits profile and preferences in the customer shell', () => {
    expect(ids(userMenuItems({ t, go: () => {}, theme: 'dark', lang: 'en', onTheme: () => {}, onLang: () => {}, onSignOut: () => {}, staff: false }))).toEqual(['theme', 'lang-en', 'lang-es', 'lang-fr', 'logout']);
  });
});

import { describe, it, expect } from 'vitest';
import { SETTINGS_GROUPS, SETTINGS_NAV, buildSettingsNav, unmappedPages, plannedEntry } from './settingsNav.js';
import { PAGES } from '../pages/index.js';
import { INVENTORY } from '../pages/inventory.js';
import { ALIASES } from '../pages/aliases.js';

const all = { can: () => true, entitled: () => true, planFor: () => 'Pro' };
const teams = [{ key: 'ENG', name: 'Engineering' }, { key: 'OPS', name: 'Operations' }];

describe('settings side nav', () => {
  it('has the Linear groups in order', () => {
    expect(SETTINGS_GROUPS).toEqual(['personal', 'issues', 'projects', 'features', 'integrations', 'administration', 'teams']);
    expect(buildSettingsNav({ ...all, teams }).map((g) => g.id)).toEqual(SETTINGS_GROUPS);
  });
  it('links every built admin and personal page', () => {
    const linked = new Set(buildSettingsNav({ ...all, teams }).flatMap((g) => g.items.map((i) => i.page?.id ?? i.page)));
    const tabs = new Set(['admin-export']); // a tab of Import & export
    for (const p of PAGES.filter((x) => x.Component && (x.area === 'Admin' || x.area === 'Personal') && !tabs.has(x.id))) expect(linked.has(p.id), p.id).toBe(true);
  });
  it('maps only to inventory pages and marks everything else planned with a spec doc', () => {
    const ids = new Set(INVENTORY.map((p) => p.id));
    for (const i of Object.values(SETTINGS_NAV).flat()) {
      if (i.page) expect(ids.has(i.page), i.id).toBe(true);
      else expect(i.planned.doc, i.id).toMatch(/\.md$/);
    }
  });
  it('has unique entry ids and no built page left unmapped', () => {
    const list = Object.values(SETTINGS_NAV).flat().map((i) => i.id);
    expect(new Set(list).size).toBe(list.length);
    expect(unmappedPages().map((p) => p.id)).toEqual([]);
  });
  it('shows planned entries with a planned route and after-launch markers', () => {
    const items = buildSettingsNav({ ...all, teams }).flatMap((g) => g.items);
    const loops = items.find((i) => i.id === 'loops');
    expect(loops.path).toBe('/settings/planned/loops'); expect(loops.planned.later).toBe(true);
    expect(items.find((i) => i.id === 'issue-templates').planned).toBeUndefined();
    expect(plannedEntry('loops').group).toBe('features');
  });
  it('keeps placeholders only for after-first-release items', () => {
    const planned = Object.values(SETTINGS_NAV).flat().filter((i) => i.planned);
    expect(planned.length).toBeGreaterThan(0);
    for (const i of planned) expect(i.planned.later, i.id).toBe(true);
    expect(planned.map((i) => i.id).sort()).toEqual(['agent-personalization', 'ai-agents', 'custom-emojis', 'google-sheets', 'loops', 'mcp-connectors', 'pulse']);
  });
  it('uses the Linear names from the glossary', () => {
    const labels = Object.values(SETTINGS_NAV).flat().map((i) => i.label);
    for (const l of ['Profile', 'Security & access', 'Code & reviews', 'Permissions', 'Workspace security', 'Issue security levels', 'Applications', 'Usage & limits', 'Billing', 'Import & export', 'Asks', 'AI & agents', 'Labels, components, releases', 'Customer requests']) expect(labels, l).toContain(l);
  });
  it('Profile and Security & access are two entries of one page', () => {
    const list = Object.values(SETTINGS_NAV).flat();
    expect(list.find((i) => i.id === 'preferences-account').page).toBe(list.find((i) => i.id === 'security-access').page);
  });
  it('shows Import & export once (Export is a tab, not a second entry)', () => {
    const labels = buildSettingsNav({ ...all, teams }).flatMap((g) => g.items.map((i) => i.label));
    expect(labels.filter((l) => /^(Import|Export)/.test(l))).toEqual(['Import & export']);
  });
  it('lists one entry per team under Your teams, linking to the team settings', () => {
    const g = buildSettingsNav({ ...all, teams }).find((x) => x.id === 'teams');
    expect(g.items.map((i) => i.path)).toEqual(['/admin/teams?team=ENG', '/admin/teams?team=OPS']);
  });
  it('hides pages the persona cannot open and the teams group without admin.settings', () => {
    const none = buildSettingsNav({ can: (p) => !p || p === 'x', entitled: () => true, planFor: () => 'Pro', teams });
    expect(none.find((g) => g.id === 'teams')).toBeUndefined();
    expect(none.flatMap((g) => g.items).some((i) => i.id === 'admin-members')).toBe(false);
  });
  it('flags plan-locked pages instead of hiding them', () => {
    const item = buildSettingsNav({ ...all, entitled: (f) => f !== 'automation', teams }).flatMap((g) => g.items).find((i) => i.id === 'admin-rules');
    expect(item.locked).toBe('Pro');
  });
  it('reduces to two personal pages for customers', () => {
    const g = buildSettingsNav({ ...all, teams, customer: true });
    expect(g).toHaveLength(1); expect(g[0].items.map((i) => i.id)).toEqual(['preferences', 'preferences-notifications']);
  });
  it('has the /settings alias, the planned route and the per-team alias', () => {
    expect(ALIASES.settings).toBe('/preferences');
    expect(ALIASES['admin-team']).toBe('/admin/teams?team=:team');
    expect(INVENTORY.find((p) => p.id === 'settings-planned').path).toBe('/settings/planned/:item');
  });
});

/** "Set as default" (F08b section 5): pure rules for the team and view display default, the user's override and the stale-version check. */
export const DEFAULT_KEYS = ['completedWindow', 'showTriage', 'nested', 'groupOrderDir', 'groupTotal', 'props', 'showEmptyGroups'];
export const PREF_KEYS = ['layout', 'groupBy', 'boardGroup', 'sortField', 'sortDir'];

/** The mock has no member roles per team, so team leads are listed here (member ids of the seed). */
export const TEAM_LEADS = { 't-eng': ['m-3'], 't-ops': ['m-3'], 't-sup': ['m-8'] };

export const scopeOf = (teamId, view) => `team:${teamId}:${view || 'all'}`;

/** Admins (settings permission) may write any default, team leads only for their own team, everyone else gets no item at all. */
export function canSetDefault(persona, teamId) {
  if (!persona || persona.kind !== 'staff') return false;
  if (persona.perms.includes('admin.settings')) return true;
  return !!persona.memberId && (TEAM_LEADS[teamId] || []).includes(persona.memberId);
}

const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o && o[k] !== undefined).map((k) => [k, o[k]]));

/** The effective display options to store: display and list preference keys only, never URL-only keys such as the peeked issue. */
export const snapshot = (display, prefs) => ({ display: pick(display, DEFAULT_KEYS), prefs: pick(prefs, PREF_KEYS) });

/** Default first, the user's own override wins for the keys they changed. */
export const applyDefault = (base, part, over = []) => {
  const out = { ...base, ...(part || {}) };
  for (const k of over) if (base && base[k] !== undefined) out[k] = base[k];
  return out;
};

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Writes a snapshot into a scope's default. `entry` is {version, display, prefs} or undefined (no row yet: created on first write, version 1).
 * 'conflict' when `expected` is not the current version, 'same' (no new version) when nothing changed.
 */
export function commitDefault(entry, snap, expected) {
  const version = entry?.version ?? 0;
  if (expected !== version) return { status: 'conflict', entry };
  if (entry && same(entry.display, snap.display) && same(entry.prefs, snap.prefs)) return { status: 'same', entry };
  return { status: 'ok', entry: { ...snap, version: version + 1 } };
}

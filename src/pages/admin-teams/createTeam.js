export const BLUEPRINTS = [{ id: 'software', label: 'Software team' }, { id: 'support', label: 'Support' }, { id: 'blank', label: 'Blank' }];
export const MAX_TEAM_DEPTH = 3;

/** Key from the name: first letters, up to 6. */
export const keyFromName = (name) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const k = (words.length > 1 ? words.map((w) => w[0]).join('') : (words[0] || '')).replace(/[^a-z]/gi, '').toUpperCase().slice(0, 6);
  return k.length === 1 ? (words[0] || '').replace(/[^a-z]/gi, '').toUpperCase().slice(0, 3) : k;
};

const depth = (teams, id) => { let n = 0, cur = teams.find((t) => t.id === id); while (cur?.parentId && n < 10) { n += 1; cur = teams.find((t) => t.id === cur.parentId); } return n; };

/** Validation of ui/admin-teams.md 1b. Returns null or `{field, code, message}` (codes: name_required, key_invalid, key_taken, parent_depth_exceeded, plan_limit). */
export function checkTeam({ name, key, parent }, teams, planLimit) {
  if (!name.trim() || name.trim().length > 60) return { field: 'name', code: 'name_required', message: 'Enter a name of 1 to 60 characters.' };
  if (!/^[A-Z]{2,6}$/.test(key)) return { field: 'key', code: 'key_invalid', message: 'Use 2 to 6 letters.' };
  if (teams.some((t) => t.key === key)) return { field: 'key', code: 'key_taken', message: `The key ${key} is already used by another team.` };
  if (parent && depth(teams, parent) + 1 >= MAX_TEAM_DEPTH) return { field: 'parent', code: 'parent_depth_exceeded', message: `Teams nest at most ${MAX_TEAM_DEPTH} levels.` };
  if (teams.length >= planLimit) return { field: 'plan', code: 'plan_limit', message: 'Your plan allows no more teams. Upgrade in Billing.' };
  return null;
}

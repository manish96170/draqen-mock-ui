import { generateSeed } from '../data/seed/index.js';
import { PERSONAS } from '../personas/personas.js';
import { entitled } from '../personas/plans.js';
import { makeCtx } from './ctx.js';

export const data = generateSeed({ issueCount: 120 });
export const personal = { favorites: [], subscriptions: {}, reminders: {}, folders: [] };
export const noop = new Proxy({}, { get: () => () => {} });
const persona = (id) => { const p = PERSONAS.find((x) => x.id === id); const m = data.members.find((x) => x.id === p.memberId); return { p, persona: { kind: p.kind, memberId: p.memberId, teamCount: m?.teamIds.length || 0 } }; };
export const ctx = (issues, { as = 'admin', plan = 'Enterprise', surface = issues.length > 1 ? 'bulk' : 'row', opts } = {}) => {
  const { p, persona: pr } = persona(as);
  return makeCtx({ surface, issues: [].concat(issues), data: { ...data, types: data.issueTypes }, personal, can: (x) => p.perms.includes(x), entitled: (f) => entitled(plan, f), persona: pr, opts });
};
export const ids = (items) => items.filter((i) => i.id).map((i) => i.id);
export const eng = data.issues.find((i) => i.teamId === 't-eng' && i.statusCategory === 'started' && !i.parentId);
export const sup = data.issues.find((i) => i.teamId === 't-sup');


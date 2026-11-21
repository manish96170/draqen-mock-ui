import { PAGES } from '../index.js';

/** Menu group order (docs/ui/admin.md section 2). */
export const GROUPS = ['workspace', 'teams', 'access', 'workflow', 'automation', 'integrations', 'data', 'security'];
const BY_DOC = { 'admin-workspace': 'workspace', 'admin-teams': 'teams', 'admin-access': 'access', 'admin-workflow': 'workflow', 'admin-sla': 'workflow',
  'admin-automation': 'automation', 'admin-integrations': 'integrations', 'admin-data': 'data' };

/**
 * File-based discovery: any `src/pages/admin-*\/page.jsx` may `export const settings = {group, label, order, feature, perm}`.
 * Pages without the export fall back to the inventory row (group derived from the spec doc).
 */
const loaders = import.meta.glob('../admin-*/page.jsx', { import: 'settings' });
let declared = null;

/** Load every page's `settings` export once (dynamic, so pages stay in their own chunks). */
export const loadDeclared = () => (declared ||= Promise.all(Object.entries(loaders).map(async ([f, l]) => [f, await l()]))
  .then((e) => Object.fromEntries(e)));

export const settingsEntries = (meta = {}) => PAGES.filter((p) => p.area === 'Admin').map((p, i) => {
  const s = meta[`../${p.id}/page.jsx`] || {};
  return {
    id: p.id, path: p.path.replace(':team', 'ENG'), group: s.group || BY_DOC[p.doc.replace(/^ui\/|\.md$/g, '')] || 'workspace',
    label: s.label || p.title, order: s.order ?? 100 + i, feature: s.feature ?? p.feature, perm: s.perm ?? p.perm,
  };
});

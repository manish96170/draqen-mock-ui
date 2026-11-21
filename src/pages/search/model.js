export const CAP = 500;
export const PRIO = ['No priority', 'Urgent', 'High', 'Medium', 'Low'];
export const SORTS = [{ id: 'relevance', label: 'Relevance' }, { id: 'updated', label: 'Updated' }, { id: 'created', label: 'Created' }];
export const ENTITIES = [
  { id: 'issues', label: 'Issues', icon: 'list' }, { id: 'projects', label: 'Projects', icon: 'folder' }, { id: 'docs', label: 'Documents', icon: 'book' },
  { id: 'customers', label: 'Customers', icon: 'building' }, { id: 'members', label: 'Users', icon: 'user' }, { id: 'views', label: 'Views', icon: 'filter' },
];
export const VIEWS = [{ id: 'v1', name: 'Active sprint' }, { id: 'v2', name: 'Open bugs' }, { id: 'v3', name: 'Support backlog' }, { id: 'v4', name: 'Checkout work' }];

/** Parse `"exact phrase"`, -exclusion, field:prefix and key shorthand (dq123 -> DQ-123). */
export function parseQuery(raw) {
  const phrases = []; const fields = {}; const not = []; const terms = [];
  const rest = raw.replace(/"([^"]+)"/g, (_, p) => { phrases.push(p.toLowerCase()); return ' '; });
  for (const w of rest.split(/\s+/).filter(Boolean)) {
    const f = /^(title|assignee|status|label|team):(.+)$/i.exec(w);
    if (f) fields[f[1].toLowerCase()] = f[2].toLowerCase();
    else if (w.length > 1 && w[0] === '-') not.push(w.slice(1).toLowerCase());
    else terms.push(w.toLowerCase());
  }
  const key = terms.map((x) => /^([a-z]+)(\d+)$/i.exec(x)).filter(Boolean).map((m) => `${m[1]}-${m[2]}`.toUpperCase());
  return { terms, phrases, not, fields, key, hl: [...terms, ...phrases].filter((x) => x.length > 1) };
}

const strip = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
export function snippet(text, hl) {
  const t = strip(text); const lo = t.toLowerCase();
  const at = hl.map((x) => lo.indexOf(x)).filter((i) => i >= 0).sort((a, b) => a - b)[0];
  if (at === undefined) return '';
  return `${at > 30 ? '…' : ''}${t.slice(Math.max(0, at - 30), at + 90)}…`;
}

/** Score one issue; returns {score, snip} or null when it does not match. `ctx.comments` is a Map issueId -> text[]. */
export function matchIssue(i, q, { deep, comments, assignee }) {
  const title = i.title.toLowerCase();
  const body = deep ? `${strip(i.description)} ${i.resolution || ''}`.toLowerCase() : '';
  const talk = deep ? (comments.get(i.id) || []) : [];
  const hay = `${i.key.toLowerCase()} ${title} ${body} ${talk.join(' ').toLowerCase()}`;
  if (q.not.some((x) => hay.includes(x))) return null;
  if (q.fields.title && !title.includes(q.fields.title)) return null;
  if (q.fields.assignee && !(assignee || '').toLowerCase().includes(q.fields.assignee)) return null;
  const words = [...q.terms.filter((x) => !q.key.some((k) => k.replace('-', '').toLowerCase() === x)), ...q.phrases];
  if (!words.every((w) => hay.includes(w)) || (q.key.length && !q.key.includes(i.key) && !words.length)) return null;
  const open = ['started', 'unstarted', 'triage'].includes(i.statusCategory);
  const score = words.reduce((s, w) => s + (title.includes(w) ? 10 : 0) + (body.includes(w) ? 3 : 1), 0) + (q.key.includes(i.key) ? 100 : 0) + (open ? 5 : 0);
  const src = !q.hl.some((x) => title.includes(x)) ? [body, ...talk].find((x) => q.hl.some((h) => x.toLowerCase().includes(h))) : '';
  return { score, snip: src ? snippet(src, q.hl) : '' };
}

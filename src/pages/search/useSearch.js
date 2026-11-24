import { useEffect, useMemo, useState } from 'react';
import { kv } from '../../store/kv.js';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { parseQuery, matchIssue, CAP, VIEWS, PRIO } from './model.js';

const KEY = 'draqen-mock-recent-searches';
const loadRecents = () => { try { return JSON.parse(kv.getItem(KEY)) || []; } catch { return []; } };
const has = (s, q) => `${s || ''}`.toLowerCase().includes(q);

/** Runs a multi-entity search over the seed; chips are structured filters, `raw` is the text with operators. */
export function useSearch(raw, { chips, sort, deep }) {
  const persona = personaById(useSelector((s) => s.settings.persona));
  const issues = useSelector(sel.issues.selectAll);
  const comments = useSelector(sel.comments.selectAll);
  const members = useSelector(sel.members.selectEntities);
  const lists = { projects: useSelector(sel.projects.selectAll), docs: useSelector(sel.docs.selectAll), customers: useSelector(sel.customers.selectAll), members: useSelector(sel.members.selectAll) };
  const statuses = useSelector(sel.statuses.selectEntities);
  const [recents, setRecents] = useState(loadRecents);
  const remember = (q) => { if (q.trim()) setRecents((r) => { const n = [q, ...r.filter((x) => x !== q)].slice(0, 8); kv.setItem(KEY, JSON.stringify(n)); return n; }); };
  useEffect(() => { const h = setTimeout(() => remember(raw), 800); return () => clearTimeout(h); }, [raw]);
  const q = useMemo(() => parseQuery(raw), [raw]);
  const talk = useMemo(() => { const m = new Map(); for (const c of comments) if (!c.internal || persona.perms.includes('comment.internal')) m.set(c.issueId, [...(m.get(c.issueId) || []), c.body.replace(/<[^>]+>/g, ' ')]); return m; }, [comments, persona]);
  return useMemo(() => {
    const active = !!(raw.trim() || chips.length);
    const keep = (i) => chips.every((c) => (c.field === 'status' ? statuses[i.statusId]?.name === c.value : c.field === 'assignee' ? i.assigneeId === c.value : c.field === 'label' ? (i.labelIds || []).includes(c.value) : c.field === 'team' ? i.teamId === c.value : PRIO[i.priority] === c.value));
    const hits = active ? issues.filter(keep).map((i) => ({ i, m: matchIssue(i, q, { deep, comments: talk, assignee: members[i.assigneeId]?.name }) })).filter((x) => x.m) : [];
    const by = { relevance: (a, b) => b.m.score - a.m.score, updated: (a, b) => b.i.updatedAt.localeCompare(a.i.updatedAt), created: (a, b) => b.i.createdAt.localeCompare(a.i.createdAt) }[sort];
    const sorted = hits.sort(by);
    const t = q.hl.length ? q.hl : q.terms;
    const other = (arr, f) => (t.length ? arr.filter((x) => t.every((w) => has(f(x), w))) : []);
    return {
      active, q, capped: sorted.length > CAP, total: sorted.length, recents, remember,
      results: { issues: sorted.slice(0, CAP), projects: other(lists.projects, (x) => x.name), docs: other(lists.docs, (x) => x.title), customers: other(lists.customers, (x) => x.name), members: other(lists.members, (x) => `${x.name} ${x.email}`), views: other(VIEWS, (x) => x.name) },
    };
  }, [raw, chips, sort, deep, issues, talk, q, statuses, members, recents, lists.projects, lists.docs, lists.customers, lists.members]);
}

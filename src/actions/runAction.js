import { deleteIssue, restoreIssue } from '../store/thunks.js';
import { personalActions, uiActions } from '../store/index.js';
import { patchMany } from '../store/menuThunks.js';
import { copyText } from './clipboard.js';
import { issueUrl, titleLink, issueMarkdown, everythingMarkdown, branchName } from './copyText.js';
import { RELATION_LABEL } from './relations.js';
import { FAVORITE_LIMIT } from '../store/personalSlice.js';

const base = () => `${location.origin}${location.pathname}`;
const names = (st, i) => ({
  status: st.statuses.entities[i.statusId]?.name, assignee: st.members.entities[i.assigneeId]?.name, project: st.projects.entities[i.projectId]?.name, cycle: st.cycles.entities[i.cycleId]?.name,
  labels: (i.labelIds || []).map((l) => st.labels.entities[l]?.name).filter(Boolean),
});

/** Direct actions behind the keymap, the menu rows without a submenu and the command menu. `ids` are the target issue ids. */
export async function runAction(rt, id, ids, extra = {}) {
  rt.afterDelete = extra.afterDelete;
  const st = rt.getState();
  const list = ids.map((x) => st.issues.entities[x]).filter(Boolean);
  const one = list[0];
  if (!one) return;
  const done = (msg) => rt.toast.push({ title: msg, kind: 'success' });
  const copy = async (text, html, msg = 'Copied') => { (await copyText(text, html)) ? done(msg) : rt.toast.push({ title: 'Copy failed. Allow clipboard access and try again.', kind: 'error' }); };
  if (id.startsWith('copy.')) {
    const url = (i) => issueUrl(i, base());
    const all = Object.values(st.issues.entities);
    if (id === 'copy.id') return copy(list.map((i) => i.key).join('\n'), null, list.length > 1 ? `Copied ${list.length} IDs` : 'Copied ID');
    if (id === 'copy.url') return copy(list.map(url).join('\n'));
    if (id === 'copy.title') return copy(list.map((i) => i.title).join('\n'));
    if (id === 'copy.titleLink') { const l = titleLink(one, url(one)); return copy(l.text, l.html); }
    if (id === 'copy.markdown') return copy(issueMarkdown(one, url(one), names(st, one)));
    if (id === 'copy.branch') return copy(branchName(one, st.members.entities[rt.me]), null, 'Copied branch name');
    if (id === 'copy.everything') {
      const who = (m) => st.members.entities[m]?.name || m;
      const subIssues = all.filter((x) => x.parentId === one.id).map((x) => ({ key: x.key, title: x.title, status: st.statuses.entities[x.statusId]?.name }));
      const relations = (one.relations || []).map((r) => ({ label: RELATION_LABEL[r.type], key: all.find((x) => x.id === r.id)?.key || r.id }));
      return copy(everythingMarkdown(one, url(one), names(st, one), { comments: Object.values(st.comments.entities).filter((c) => c.issueId === one.id), subIssues, relations, who, canInternal: rt.can('comment.internal') }));
    }
  }
  if (id === 'issue.favorite') {
    const on = list.every((i) => st.personal.favorites.some((f) => f.type === 'issue' && f.targetId === i.id));
    const todo = list.filter((i) => st.personal.favorites.some((f) => f.type === 'issue' && f.targetId === i.id) === !on);
    if (!on && st.personal.favorites.length + todo.length > FAVORITE_LIMIT) return rt.toast.push({ title: `Favorites are full (${FAVORITE_LIMIT}). Remove one first.`, kind: 'error' });
    todo.forEach((i) => rt.dispatch(personalActions.toggleFavorite({ type: 'issue', targetId: i.id })));
    return rt.toast.push({ title: on ? 'Removed from favorites' : 'Added to favorites', kind: 'success', undo: () => todo.forEach((i) => rt.dispatch(personalActions.toggleFavorite({ type: 'issue', targetId: i.id }))) });
  }
  if (id === 'issue.subscribe') { const on = list.every((i) => st.personal.subscriptions[i.id]); rt.dispatch(personalActions.setSubscribed({ ids, on: !on })); return done(on ? 'Unsubscribed' : 'Subscribed'); }
  if (id === 'issue.assignMe') return rt.handlers(ids).set({ assigneeId: rt.me });
  if (id.startsWith('rel.')) return rt.handlers(ids).createRelated(id.slice(4));
  if (id.startsWith('conv.')) return rt.handlers(ids).convert(id.slice(5));
  if (id === 'issue.subscribers') return rt.setDialog({ type: 'subscribers', ids });
  if (id === 'issue.moveTeam') return rt.setDialog({ type: 'moveTeam', ids });
  if (id.startsWith('mark.')) return rt.setDialog({ type: 'pickIssue', ids, kind: id.slice(5) });
  if (id === 'create.sub') return rt.dispatch(uiActions.patch({ createOpen: true, createTemplates: false, createPrefill: { teamKey: st.teams.entities[one.teamId]?.key, asSubIssue: true, parentKey: one.key, relation: { kind: 'sub', issueId: one.id, key: one.key } } }));
  if (id.startsWith('order.')) return rt.handlers(ids).order(id.slice(6));
  if (id === 'issue.archive') {
    try { const undo = await rt.dispatch(patchMany(list.map((i) => ({ id: i.id, patch: { archivedAt: new Date().toISOString() } })))); return rt.toast.push({ title: list.length > 1 ? `Archived ${list.length} issues` : `Archived ${one.key}`, undo: () => rt.dispatch(patchMany(undo)) }); } catch (e) { return rt.toast.push({ title: e.message, kind: 'error' }); }
  }
  if (id === 'issue.delete') {
    if (list.some((i) => st.issues.ids.some((x) => st.issues.entities[x].parentId === i.id)) && !extra.confirmed) return rt.setDialog({ type: 'deleteSubs', ids });
    const rows = [];
    try { for (const i of list) rows.push(await rt.dispatch(deleteIssue(i.id))); } catch (e) { rt.toast.push({ title: e.code === 'forbidden' ? 'You do not have permission to delete.' : e.message, kind: 'error' }); }
    if (rows.length) rt.toast.push({ title: rows.length > 1 ? `Deleted ${rows.length} issues` : `Deleted ${rows[0].key}`, undo: () => rows.forEach((r) => rt.dispatch(restoreIssue(r))) });
    rt.afterDelete?.(rows);
    return;
  }
  if (id === 'open.tab') return window.open(issueUrl(one, base()), '_blank', 'noopener');
  if (id === 'open.peek') return rt.dispatch(uiActions.patch({ peekIssueId: one.id }));
  if (id === 'open.full') return rt.nav(`/issue/${one.key}`);
  if (id === 'open.desktop') { location.href = String(extra.template || '').replace('{key}', one.key).replace('{url}', encodeURIComponent(issueUrl(one, base()))); return; }
  if (id === 'open.pr') return extra.url && window.open(extra.url, '_blank', 'noopener');
  if (id === 'issue.rename') return rt.nav(`/issue/${one.key}`);
}

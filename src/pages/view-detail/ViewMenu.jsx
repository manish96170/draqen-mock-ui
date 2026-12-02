import { useState } from 'react';
import { useSelector } from 'react-redux';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { ActionMenu } from '../../ui-kit/ActionMenu/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { sel } from '../../store/selectors.js';
import { runQuery } from '../../store/queryEngine.js';
import { copyText } from '../../actions/clipboard.js';
import { useNavigate } from '../../router/index.jsx';

const csv = (rows) => rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
/** "Issue view options" menu of a saved view (spec issue-list-surfaces 7): Edit, Duplicate, Owner, Move to, Subscribe, Copy link, Export issues as CSV, Delete. Rows need their atom (here: canEdit). */
export function ViewMenu({ view, canEdit, filter, onSave, onRemove, onEdit }) {
  const [at, setAt] = useState(null);
  const toast = useToast();
  const nav = useNavigate();
  const members = useSelector(sel.members.selectAll);
  const teams = useSelector(sel.teams.selectAll);
  const issues = useSelector(sel.issues.selectAll);
  const done = (title) => toast.push({ title, kind: 'success' });
  const exportCsv = () => {
    const rows = runQuery(issues, { filter: { op: 'and', children: filter } }).rows.map((r) => issues.find((i) => i.id === r.id));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv([['Key', 'Title', 'Status', 'Priority'], ...rows.map((i) => [i.key, i.title, i.statusCategory, i.priority])])], { type: 'text/csv' }));
    a.download = `${view.name}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const scopes = [{ id: 'personal', label: 'Personal' }, { id: 'workspace', label: 'Workspace' }, ...teams.map((t) => ({ id: `team:${t.id}`, label: t.name }))];
  const cur = view.scope === 'team' ? `team:${view.teamId}` : view.scope;
  const items = [
    ...(canEdit ? [{ id: 'edit', label: 'Edit...', icon: 'italic', onSelect: onEdit }] : []),
    { id: 'dup', label: 'Duplicate...', icon: 'paperclip', onSelect: () => { const id = `v-copy-${Date.now().toString(36)}`; onSave({ ...structuredClone(view), id, name: `${view.name} (copy)`, scope: 'personal', teamId: undefined, favorite: false }); done('View duplicated'); nav(`/view/${id}`); } },
    ...(canEdit ? [{ id: 'owner', label: 'Owner', icon: 'user', sub: { placeholder: 'Change owner...', items: members.map((m) => ({ id: m.id, label: m.name, checked: view.ownerId === m.id, announce: `Owner: ${m.name}`, onSelect: () => onSave({ id: view.id, ownerId: m.id }) })) } },
      { id: 'move', label: 'Move to', icon: 'folder', sub: { placeholder: 'Move to...', filter: false, items: scopes.map((s) => ({ id: s.id, label: s.label, checked: cur === s.id, announce: `Moved to ${s.label}`, onSelect: () => onSave({ id: view.id, scope: s.id.startsWith('team:') ? 'team' : s.id, teamId: s.id.startsWith('team:') ? s.id.slice(5) : undefined }) })) } }] : []),
    { id: 'sub', label: view.subscribed ? 'Unsubscribe' : 'Subscribe', icon: 'bell', onSelect: () => onSave({ id: view.id, subscribed: !view.subscribed }) },
    { id: 'link', label: 'Copy link', icon: 'link', onSelect: async () => { await copyText(location.href); done('Link copied'); } },
    { id: 'csv', label: 'Export issues as CSV', onSelect: exportCsv },
    ...(canEdit ? [{ separator: true }, { id: 'del', label: 'Delete', icon: 'trash', danger: true, onSelect: () => { onRemove(view.id); nav('/views'); toast.push({ title: `Deleted view ${view.name}` }); } }] : []),
  ];
  return (
    <>
      <IconButton icon="more" label="Issue view options" aria-haspopup="menu" onClick={(e) => setAt({ rect: e.currentTarget.getBoundingClientRect() })} />
      <ActionMenu open={!!at} anchor={at} label="Issue view options" spec={{ items, filter: false, placeholder: 'Issue view options' }} onClose={() => setAt(null)} />
    </>
  );
}

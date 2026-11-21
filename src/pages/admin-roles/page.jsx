import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { MatrixEditorPage } from '../../templates/index.js';
import { PermissionMatrix, stateOf } from '../../ui-kit/PermissionMatrix/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { sel } from '../../store/selectors.js';
import { useT } from '../../i18n/index.jsx';
import { useRoleDraft } from './useRoleDraft.js';
import { RoleToolbar } from './Toolbar.jsx';
import { OverrideList } from './OverrideList.jsx';
import { OverridePanel } from './OverridePanel.jsx';

export const settings = { group: 'access', label: 'Roles and permissions', order: 30, perm: 'admin.access' };

export default function AdminRolesPage() {
  const t = useT();
  const toast = useToast();
  const members = useSelector(sel.members.selectAll);
  const d = useRoleDraft();
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(['owner', 'admin', 'developer', 'dev_lead', 'qa', 'viewer']);
  const [compare, setCompare] = useState(false);
  const [onlyDiff, setOnlyDiff] = useState(false);
  const [panel, setPanel] = useState(false);
  const [cloneFrom, setCloneFrom] = useState('developer');
  const cols = useMemo(() => (compare ? d.cols.filter((c) => shown.includes(c.id)).slice(0, 2) : d.cols.filter((c) => shown.includes(c.id))), [d.cols, shown, compare]);
  const rows = useMemo(() => d.groups.map((g) => ({ ...g, children: g.children.filter((a) => (!q || a.id.includes(q.toLowerCase()) || g.label.toLowerCase().includes(q.toLowerCase()))
    && (!(onlyDiff || compare) || new Set(cols.map((c) => stateOf(d.draft, a.id, c.id))).size > 1)) })).filter((g) => g.children.length), [d, q, onlyDiff, compare, cols]);
  const affected = new Set([...d.changedKeys].map((k) => k.split(':')[1])).size ? members.length : 0;
  return (
    <MatrixEditorPage title={t('admin.roles.title')} description={t('admin.roles.desc')} dirty={d.dirty} changes={d.changedKeys.size} before={d.before} after={d.after}
      onDiscard={d.discard} onPublish={() => { d.publish(); toast.push({ title: `Published. ${affected} users are affected by the new permissions.` }); }}
      toolbar={<RoleToolbar q={q} setQ={setQ} all={d.cols} shown={shown} setShown={setShown} compare={compare} setCompare={setCompare} onlyDiff={onlyDiff} setOnlyDiff={setOnlyDiff}
        cloneFrom={cloneFrom} setCloneFrom={setCloneFrom} onClone={() => { const id = d.clone(cloneFrom, 'Custom role'); setShown((s) => [...s, id]); }} />}>
      <Stack dir="col" align="stretch" gap="6">
        <Stack dir="col" align="stretch" height="min(520px, 60vh)">
          <PermissionMatrix label="Permissions by role" rows={rows} cols={cols} value={d.draft} onSet={d.setCells} changedKeys={d.changedKeys} />
        </Stack>
        <OverrideList overrides={d.overrides} onAdd={() => setPanel(true)} />
      </Stack>
      <OverridePanel open={panel} onClose={() => setPanel(false)} onAdd={d.addOverride} />
    </MatrixEditorPage>
  );
}

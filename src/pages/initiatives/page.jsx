import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { DatePicker } from '../../ui-kit/DatePicker/index.jsx';
import { HealthChip } from '../../ui-kit/HealthChip/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { sel } from '../../store/selectors.js';
import { useNavigate } from '../../router/index.jsx';
import { useStructure, nextId } from '../../store/structure.js';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { ago as timeAgo } from '../../store/timeAgo.js';
import { InitiativesOff, STATUS_LABEL, slugify, useProjectsVisible } from '../../store/initiativesShared.jsx';

export default function InitiativesPage() {
  const nav = useNavigate();
  const { can } = useCapabilities();
  const { s, patch } = useStructure();
  const members = useSelector(sel.members.selectAll);
  const visible = useProjectsVisible();
  const [group, setGroup] = useState('status');
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const who = (id) => members.find((m) => m.id === id)?.name || '—';
  const rows = useMemo(() => s.initiatives.map((i) => ({ ...i, health: i.updates[0]?.health, last: i.updates[0]?.at, count: i.projectIds.filter((p) => visible.has(p)).length })), [s.initiatives, visible]);
  const groups = useMemo(() => {
    const key = (r) => (group === 'owner' ? who(r.ownerId) : STATUS_LABEL[r.status]);
    return [...new Set(rows.map(key))].map((g) => ({ g, rows: rows.filter((r) => key(r) === g) }));
  }, [rows, group, members]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!s.settings.initiativesEnabled) return <InitiativesOff />;
  const create = () => {
    const id = nextId('in', s.initiatives);
    patch({ initiatives: [...s.initiatives, { id, slug: slugify(name), name: name.trim(), status: 'planned', ownerId: 'm-1', targetDate: target, summary: '', projectIds: [], updates: [] }] });
    setOpen(false); setName(''); setTarget('');
  };
  return (
    <ListPage title="Initiatives" subtitle={<span className="dq-tabular">{rows.length}</span>}
      actions={can('planning.edit') && <Button variant="primary" icon="plus" onClick={() => setOpen(true)}>New initiative</Button>}
      toolbar={<Select aria-label="Group by" value={group} onChange={setGroup} options={[{ id: 'status', label: 'Group by status' }, { id: 'owner', label: 'Group by owner' }]} />}
      banner={<Banner tone="info">An initiative groups projects across teams. A project belongs to one initiative. Initiatives show their projects side by side and have no percentage of their own.</Banner>}>
      {!rows.length ? <EmptyState icon="flag" title="No initiatives yet" description="Initiatives are the optional level above projects (setting Initiatives)." /> : (
        <Stack dir="col" align="stretch" gap="5">
          {groups.map(({ g, rows: list }) => (
            <section key={g} aria-label={g}>
              <h2 className="dq-h2" style={{ margin: '0 0 8px' }}>{g} <span className="dq-tabular">{list.length}</span></h2>
              <DataTable autoHeight label={`Initiatives: ${g}`} rows={list} rowHeight={44} onRowOpen={(r) => nav(`/initiatives/${r.slug}`)} columns={[
                { id: 'name', header: 'Initiative', width: 260, render: (r) => <Button variant="ghost" onClick={() => nav(`/initiatives/${r.slug}`)}>{r.name}</Button> },
                { id: 'status', header: 'Status', width: 120, render: (r) => <Chip>{STATUS_LABEL[r.status]}</Chip> },
                { id: 'health', header: 'Health', width: 120, render: (r) => <HealthChip value={r.health} /> },
                { id: 'owner', header: 'Owner', width: 160, render: (r) => who(r.ownerId) },
                { id: 'targetDate', header: 'Target date', width: 120, render: (r) => r.targetDate || '—' },
                { id: 'count', header: 'Projects', width: 90 },
                { id: 'last', header: 'Latest update', width: 130, render: (r) => (r.last ? timeAgo(r.last) : 'None yet') },
              ]} />
            </section>
          ))}
        </Stack>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} title="New initiative" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" disabled={!name.trim()} onClick={create}>Create initiative</Button></>}>
        <Stack dir="col" align="stretch" gap="5">
          <FormField label="Name" required><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField>
          <FormField label="Target date"><DatePicker value={target} onChange={(v) => setTarget(v || '')} /></FormField>
        </Stack>
      </Dialog>
    </ListPage>
  );
}

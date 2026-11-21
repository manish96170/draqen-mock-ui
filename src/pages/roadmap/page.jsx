import { useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Timeline } from '../../ui-kit/Timeline/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Skeleton } from '../../ui-kit/Skeleton/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { usePlanning } from '../../store/planning.js';
import { sel } from '../../store/selectors.js';
import { useNavigate } from '../../router/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { NOW, DAY } from '../../data/prng.js';
import { useRoadmapRows } from './useRoadmapRows.js';
import { Toolbar } from './Toolbar.jsx';
import { ShareDialog } from './ShareDialog.jsx';

const csv = (rows) => ['name,start,target,progress', ...rows.map((r) => `"${r.name}",${r.start},${r.end},${Math.round(r.progress)}`)].join('\n');

export default function RoadmapPage() {
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const { can } = useCapabilities();
  const plan = usePlanning();
  const labels = useSelector(sel.labels.selectAll);
  const customers = useSelector(sel.customers.selectAll);
  const [filter, setFilter] = useState([]);
  const [groupBy, setGroupBy] = useState('none');
  const [zoom, setZoom] = useState('quarter');
  const [sharing, setSharing] = useState(false);
  const edit = can('planning.edit');
  const { rows, deps } = useRoadmapRows({ plan, groupBy, filter, edit });
  const share = plan.shares.find((s) => !s.revoked);
  const move = (id, p) => { plan.act.patch('projects', id, { startDate: p.start, targetDate: p.end }); toast.push({ title: 'Dates updated (audited)', undo: () => { const o = plan.projects.find((x) => x.id === id); plan.act.patch('projects', id, { startDate: o.startDate, targetDate: o.targetDate }); } }); };
  const download = () => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv(rows)], { type: 'text/csv' })), download: 'roadmap.csv' }); a.click(); URL.revokeObjectURL(a.href); };
  const today = new Date(NOW).toISOString().slice(0, 10);
  const create = (l) => { plan.shares.forEach((s) => plan.act.patch('shares', s.id, { revoked: true })); plan.act.add('shares', { id: `sh-${Date.now()}`, token: `rdm-${Math.random().toString(16).slice(2, 8)}`, orgId: l.orgId, expires: new Date(NOW + l.expiresInDays * DAY).toISOString().slice(0, 10), revoked: false }); };
  if (!plan.ready) return <Skeleton height={300} />;
  const view = rows.map((r) => ({ ...r, label: r.name }));
  return (
    <ListPage title="Roadmap" subtitle={`${rows.length} ${t.term('project', true).toLowerCase()}`} banner={plan.external && <Banner tone="info">Read-only view of {t.term('project', true).toLowerCase()} shared with your organisation.</Banner>}
      toolbar={<Toolbar plan={plan} labels={labels} filter={filter} setFilter={setFilter} groupBy={groupBy} setGroupBy={setGroupBy} zoom={zoom} setZoom={setZoom} onShare={() => setSharing(true)} onCsv={download} />}>
      <Timeline label="Roadmap" rows={view} deps={deps} zoom={zoom} today={today} onChange={edit ? move : undefined} onOpen={(id) => nav(`/project/${id}`)} emptyLabel="No projects match these filters" />
      <ShareDialog open={sharing} onClose={() => setSharing(false)} share={share} customers={customers} projects={plan.projects} canEdit={edit} onCreate={create} onRevoke={() => plan.shares.forEach((s) => plan.act.patch('shares', s.id, { revoked: true }))} />
    </ListPage>
  );
}

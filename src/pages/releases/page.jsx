import { useMemo, useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Skeleton } from '../../ui-kit/Skeleton/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { usePlanning, rollup, releaseIssues } from '../../store/planning.js';
import { useRefs } from '../../store/useRefs.js';
import { useT } from '../../i18n/index.jsx';
import { ReleaseList } from './ReleaseList.jsx';
import { ReleasePage } from './ReleasePage.jsx';

export default function ReleasesPage() {
  const t = useT();
  const { can } = useCapabilities();
  const plan = usePlanning();
  const refs = useRefs();
  const [team, setTeam] = useState('');
  const [open, setOpen] = useState(null);
  const rows = useMemo(() => plan.releases.filter((r) => !team || r.teamId === team).map((r) => {
    const fixed = releaseIssues(r, plan.issues);
    const st = rollup(fixed);
    return { ...r, project: plan.projects.find((p) => p.id === r.projectId)?.name || '—', pct: st.pct, done: st.done, total: st.total };
  }).filter((r) => plan.projects.some((p) => p.id === r.projectId)), [plan.releases, plan.issues, plan.projects, team]);
  if (!plan.ready) return <Skeleton height={240} />;
  const rel = plan.releases.find((r) => r.id === open);
  if (rel) {
    const next = plan.releases.filter((r) => r.projectId === rel.projectId && r.slot > rel.slot).sort((a, b) => a.slot - b.slot)[0];
    const fixed = releaseIssues(rel, plan.issues);
    const affects = plan.issues.filter((i) => i.projectId === rel.projectId && i.typeId === 'ty-bug' && !fixed.includes(i)).slice(0, 4);
    return <ReleasePage rel={rel} next={next} fixed={fixed} affects={affects} refs={refs} edit={can('planning.edit')} act={plan.act} onBack={() => setOpen(null)} />;
  }
  return (
    <ListPage title={t.term('version', true)} subtitle={<span className="dq-tabular">{rows.length}</span>}
      toolbar={<Select aria-label="Team" value={team} onChange={setTeam} options={[{ id: '', label: 'All teams' }, ...plan.teams.map((x) => ({ id: x.id, label: x.name }))]} />}>
      {rows.length ? <ReleaseList rows={rows} onOpen={setOpen} /> : <EmptyState icon="tag" title="No releases" />}
    </ListPage>
  );
}

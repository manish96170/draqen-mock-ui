import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { PRIORITIES } from '../../ui-kit/PriorityIcon/index.jsx';
import { sel } from '../../store/selectors.js';
import { parseSegment, resolveIds, MAX_IDS } from '../../store/idList.js';
import { useVD } from '../../store/viewsDashboards.js';
import { personaById } from '../../personas/index.js';
import { useNavigate } from '../../router/index.jsx';

const DISPLAY = { layout: 'list', groupBy: 'none', subGroupBy: 'none', sort: 'updatedAt', density: 'compact', showSub: true, columns: ['key', 'title', 'status', 'assignee'] };

/** Read-only cross-team list of the issues named in the URL (F07c RULE-8 to RULE-10). Order of the input is kept; omitted identifiers are never counted or named. */
export default function IssueIdListPage({ params }) {
  const nav = useNavigate();
  const toast = useToast();
  const { saveView } = useVD();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const entities = useSelector((s) => s.issues.entities);
  const statuses = useSelector(sel.statuses.selectAll);
  const members = useSelector(sel.members.selectAll);
  const teams = useSelector(sel.teams.selectAll);
  const plan = useMemo(() => parseSegment(params.ids), [params.ids]);
  const issues = useMemo(() => resolveIds(plan.ids, Object.values(entities).filter(Boolean)), [plan, entities]);
  useEffect(() => { if (plan.single) nav(`/issue/${encodeURIComponent(plan.single)}`, { replace: true }); }, [plan.single, nav]);
  if (plan.single) return null;
  if (plan.tooMany) return <EmptyState icon="warning" title="Too many identifiers" description={`A list can hold at most ${MAX_IDS} identifiers. You gave ${plan.count}. Remove some and try again.`} />;
  const name = (list, id) => list.find((x) => x.id === id)?.name || '';
  const save = () => {
    const id = `v-${Date.now()}`;
    saveView({ id, name: 'Issues by identifier', entity: 'issues', scope: 'personal', ownerId: persona.memberId, favorite: false, subscribed: false, pinned: 'none', query: '', grants: [], link: null, display: DISPLAY,
      filter: [{ id: 'ids', field: 'id', op: 'in', value: issues.map((i) => i.id) }], versions: [{ id: `${id}-v1`, n: 1, by: persona.label, at: new Date().toISOString(), summary: 'Created from an identifier list' }] });
    toast.push({ title: 'Saved as a view', kind: 'success' });
    nav(`/view/${id}`);
  };
  const columns = [
    { id: 'key', header: 'Key', width: 90, render: (i) => i.key }, { id: 'title', header: 'Title', width: 360, render: (i) => i.title },
    { id: 'team', header: 'Team', width: 130, render: (i) => name(teams, i.teamId) },
    { id: 'status', header: 'Status', width: 140, render: (i) => <Chip dot={`var(--dq-status-${i.statusCategory})`}>{name(statuses, i.statusId)}</Chip> },
    { id: 'assignee', header: 'Assignee', width: 150, render: (i) => name(members, i.assigneeId) || 'Unassigned' }, { id: 'priority', header: 'Priority', width: 100, render: (i) => PRIORITIES[i.priority] },
  ];
  return (
    <ListPage title={`${issues.length} ${issues.length === 1 ? 'issue' : 'issues'}`}
      banner={<Banner tone="info" title="This list is not saved." action={<Button size="sm" onClick={save}>Save as view</Button>}>It exists only in this link.</Banner>}
      footer={<span role="status">{issues.length} shown</span>}>
      <div style={{ height: 'min(60vh, 560px)' }}>
        <DataTable label="Issues by identifier" columns={columns} rows={issues} onRowOpen={(i) => nav(`/issue/${i.key}`)}
          empty={<EmptyState icon="list" title="No issues to show" description="None of the identifiers matched an issue you can open." />} />
      </div>
    </ListPage>
  );
}

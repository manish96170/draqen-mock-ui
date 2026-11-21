import { useSelector } from 'react-redux';
import { Button } from '../../ui-kit/Button/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { ProjectsView } from '../../planning/ProjectsView.jsx';
import { sel } from '../../store/selectors.js';
import { useT } from '../../i18n/index.jsx';

export default function TeamProjectsPage({ params }) {
  const t = useT();
  const team = useSelector((s) => sel.teams.selectAll(s).find((x) => x.key === params.team));
  if (!team) return <EmptyState icon="warning" title="Team not found" />;
  return <ProjectsView teamId={team.id} title={`${team.name} · ${t.term('project', true)}`} actions={<PermissionGate perm="planning.edit"><Button variant="primary" icon="plus" kbd="C">{`New ${t.term('project').toLowerCase()}`}</Button></PermissionGate>} />;
}

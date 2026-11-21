import { Button } from '../../ui-kit/Button/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { ProjectsView } from '../../planning/ProjectsView.jsx';
import { useT } from '../../i18n/index.jsx';

export default function ProjectsPage() {
  const t = useT();
  return <ProjectsView title={t.term('project', true)} actions={<PermissionGate perm="planning.edit"><Button variant="primary" icon="plus" kbd="C">{`New ${t.term('project').toLowerCase()}`}</Button></PermissionGate>} />;
}

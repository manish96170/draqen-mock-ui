import { ListPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export const settings = { group: 'Instance', label: 'Automation detections', order: 50, feature: null, perm: 'instance.superadmin' };

export default function InstanceAutomationPage() {
  return (
    <ListPage title="Automation detections" subtitle="Scripted sign-ups and token creation spotted by heuristics">
      <SimpleTable label="Detections" rows={SEEDS.instanceAdmin.automation} columns={[{ id: 'when', header: 'When' }, { id: 'workspace', header: 'Workspace' }, { id: 'kind', header: 'Pattern' }, { id: 'count', header: 'Events', align: 'end' }, { id: 'action', header: 'Action taken', render: (r) => <Chip tone="warning">{r.action}</Chip> }]} />
    </ListPage>
  );
}

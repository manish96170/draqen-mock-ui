import { ListPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export const settings = { group: 'Features', label: 'Asks', order: 80, perm: 'admin.settings' };

export default function AdminAsksPage() {
  const rows = SEEDS.structure.asks;
  return (
    <ListPage title="Asks" subtitle={<span className="dq-tabular">{rows.length}</span>}
      banner={<Banner tone="info">A read-only overview of intake sources: portal, email, Slack forms and the widget. Each source is tied to a team and a template. Change them under Integrations and in the team settings.</Banner>}>
      <SimpleTable label="Intake sources" rows={rows} columns={[{ id: 'source', header: 'Source' }, { id: 'address', header: 'Address or channel' }, { id: 'team', header: 'Team' }, { id: 'template', header: 'Template' },
        { id: 'status', header: 'Status', render: (r) => <Chip tone={r.status === 'active' ? 'success' : 'neutral'}>{r.status}</Chip> }]} />
    </ListPage>
  );
}

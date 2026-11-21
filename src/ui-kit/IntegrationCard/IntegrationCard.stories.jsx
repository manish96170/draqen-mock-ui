import { IntegrationCard } from './index.jsx';
import { Button } from '../Button/index.jsx';

export const States = () => (
  <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(3, 280px)' }}>
    <IntegrationCard title="GitHub" status="connected" scope="Workspace" lastEvent="PR merged, 2 min ago" actions={<Button>Configure</Button>} />
    <IntegrationCard title="Slack" status="error" scope="Team: Support" lastEvent="Token expired" actions={<Button>Reconnect</Button>} />
    <IntegrationCard title="Salesforce" status="off" plan="Enterprise" actions={<Button>Configure</Button>} />
  </div>
);

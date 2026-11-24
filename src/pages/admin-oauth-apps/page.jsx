import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Integrations', label: 'Applications', order: 40, perm: 'admin.settings' };
const TONE = { pending: ['warning', 'clock'], approved: ['success', 'check'], revoked: ['danger', 'x'] };

export default function AdminOauthAppsPage() {
  const toast = useToast();
  const [apps, setApps] = usePersistentState('admin-oauth-apps.apps', SEEDS.integrations.oauthApps);
  const set = (id, status) => { setApps((l) => l.map((a) => (a.id === id ? { ...a, status } : a))); toast.push({ title: `App ${status}`, kind: status === 'approved' ? 'success' : 'info' }); };
  const pending = apps.filter((a) => a.status === 'pending').length;
  return (
    <ListPage title="Applications" subtitle="Third-party approval list" banner={pending > 0 && <Banner tone="warning" title={`${pending} apps wait for approval.`}>Users cannot authorise an app until an admin approves it.</Banner>}
      actions={<Button icon="plus">Create app</Button>}>
      <Stack dir="col" height="min(340px, 50vh)" align="stretch">
        <DataTable label="Applications" rows={apps} rowHeight={44} columns={[
          { id: 'name', header: 'App', width: 160 }, { id: 'developer', header: 'Developer', width: 140 }, { id: 'scopes', header: 'Scopes', width: 120 }, { id: 'actor', header: 'Acts as', width: 160 },
          { id: 'status', header: 'Status', width: 110, render: (r) => <Chip tone={TONE[r.status][0]} icon={TONE[r.status][1]}>{r.status}</Chip> }, { id: 'users', header: 'Users', width: 70 },
          { id: 'act', header: '', width: 200, render: (r) => (r.status === 'pending'
            ? <Stack gap="2"><Button size="sm" variant="primary" onClick={() => set(r.id, 'approved')}>Approve</Button><Button size="sm" onClick={() => set(r.id, 'revoked')}>Reject</Button></Stack>
            : <Button size="sm" variant="danger" onClick={() => set(r.id, 'revoked')}>Revoke</Button>) }]} />
      </Stack>
    </ListPage>
  );
}

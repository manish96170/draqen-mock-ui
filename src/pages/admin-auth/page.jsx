import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { REALMS, PROVIDER_LABEL } from '../../data/seeds/access.js';
import { RealmForm } from './RealmForm.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'access', label: 'Auth realms', order: 60, feature: 'sso', perm: 'admin.access' };

export default function AdminAuthPage() {
  const t = useT();
  const toast = useToast();
  const [realms, setRealms] = usePersistentState('admin-auth.realms', REALMS);
  const [sel, setSel] = useState('rl1');
  const cur = realms.find((r) => r.id === sel);
  return (
    <ListPage title={t('admin.auth.title')} subtitle={`${realms.filter((r) => r.enabled).length} enabled`}>
      <Stack dir="col" align="stretch" gap="6">
        <Stack dir="col" align="stretch" height="240px">
          <DataTable label="Auth realms" rows={realms} rowHeight={40} onRowOpen={(r) => setSel(r.id)} columns={[
            { id: 'name', header: 'Realm', width: 220, render: (r) => <Button variant="ghost" size="sm" onClick={() => setSel(r.id)}>{r.name}</Button> },
            { id: 'provider', header: 'Provider', width: 160, render: (r) => PROVIDER_LABEL[r.provider] },
            { id: 'memberType', header: 'Member type', width: 130 },
            { id: 'enabled', header: 'Status', width: 110, render: (r) => <Chip tone={r.enabled ? 'success' : 'neutral'}>{r.enabled ? 'on' : 'off'}</Chip> },
            { id: 'enforce2fa', header: '2FA', width: 90, render: (r) => (r.enforce2fa ? 'Enforced' : 'Optional') }]} />
        </Stack>
        {cur ? <RealmForm key={cur.id} realm={cur} onChange={(n) => setRealms((l) => l.map((r) => (r.id === n.id ? n : r)))} onSave={() => toast.push({ title: `${cur.name} saved` })} />
          : <EmptyState icon="lock" title="Select a realm" />}
      </Stack>
    </ListPage>
  );
}

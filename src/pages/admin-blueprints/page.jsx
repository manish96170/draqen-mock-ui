import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { MergePreview } from './MergePreview.jsx';
import { ImportExport } from './ImportExport.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'workspace', label: 'Blueprints', order: 30, feature: 'blueprints', perm: 'admin.settings' };

export default function AdminBlueprintsPage() {
  const toast = useToast();
  const [rows, setRows] = usePersistentState('admin-blueprints.rows', SEEDS.adminConfig.blueprints);
  const [apply, setApply] = useState(null);
  const [io, setIo] = useState(null);
  const done = (bp) => { setRows(rows.map((r) => (r.id === bp.id ? { ...r, applied: true, newer: undefined } : r))); setApply(null); toast.push({ title: `Applied ${bp.name} (draft published)`, kind: 'success' }); };
  return (
    <ListPage title="Blueprints" subtitle="Apply once, re-apply additively, share as a file" actions={<><Button onClick={() => setIo('import')}>Import</Button><Button variant="primary" onClick={() => setIo('save')}>Save as blueprint</Button></>}>
      <EntitlementLock feature="blueprints">
        <DataTable autoHeight label="Blueprints" rows={rows} rowHeight={44} columns={[
          { id: 'name', header: 'Name', width: 220 },
          { id: 'version', header: 'Version', width: 90 },
          { id: 'kind', header: 'Kind', width: 110, render: (r) => <Chip tone={r.builtin ? 'accent' : 'neutral'}>{r.builtin ? 'Built-in' : 'Custom'}</Chip> },
          { id: 'parts', header: 'Includes', width: 300, render: (r) => r.parts.join(', ') || 'Nothing' },
          { id: 'applied', header: 'State', width: 190, render: (r) => (r.newer ? <Chip tone="warning" icon="info">Newer {r.newer} available</Chip> : r.applied ? <Chip tone="success" icon="check">Applied</Chip> : '') },
          { id: 'act', header: '', width: 200, render: (r) => <><Button size="sm" onClick={() => setApply(r)}>Apply</Button><Button size="sm" variant="ghost" onClick={() => setIo(r)}>Export</Button></> },
        ]} />
      </EntitlementLock>
      <MergePreview bp={apply} onClose={() => setApply(null)} onApply={done} />
      <ImportExport mode={io} onClose={() => setIo(null)} />
    </ListPage>
  );
}

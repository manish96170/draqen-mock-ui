import { useEffect, useMemo, useState } from 'react';
import { DashboardPage } from '../../templates/index.js';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { FilterChips } from '../../ui-kit/FilterChips/index.jsx';
import { Link } from '../../router/index.jsx';
import { PAGES } from '../index.js';
import { loadUses } from '../uses.js';

const TONE = { reference: 'success', built: 'accent', stub: 'neutral' };

export default function DesignMapPage() {
  const [sort, setSort] = useState({ id: 'area', dir: 'asc' });
  const [only, setOnly] = useState(null);
  const [uses, setUses] = useState({});
  useEffect(() => { loadUses().then(setUses); }, []);
  const rows = useMemo(() => {
    const r = PAGES.filter((p) => !only || p.status === only).map((p) => ({ ...p, usedComponents: uses[p.id] || p.usedComponents }));
    const sorted = r.toSorted((a, b) => (String(a[sort.id]) > String(b[sort.id]) ? 1 : -1) * (sort.dir === 'asc' ? 1 : -1));
    return [...sorted.filter((p) => p.id === 'hub'), ...sorted.filter((p) => p.id !== 'hub')];
  }, [sort, only, uses]);
  const by = (s) => PAGES.filter((p) => p.status === s).length;
  const kit = new Set(PAGES.flatMap((p) => uses[p.id] || p.usedComponents));
  return (
    <DashboardPage title="Design map"
      toolbar={<FilterChips filters={only ? [{ id: 'o', fieldLabel: 'Status', opLabel: 'is', valueLabel: only }] : []} onRemove={() => setOnly(null)} />}
      widgets={[
        { id: 'sum', title: 'Coverage', span: 3, node: (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['reference', 'built', 'stub'].map((s) => <Chip key={s} tone={TONE[s]} onClick={() => setOnly(only === s ? null : s)}>{s}: {by(s)}</Chip>)}
            <Chip>{PAGES.length} pages</Chip><Chip>{kit.size} distinct kit/template components referenced</Chip>
          </div>) },
        { id: 'tbl', title: 'All pages', span: 3, node: (
          <div style={{ height: 'min(560px, 60vh)' }}>
            <DataTable label="Pages" rows={rows} sort={sort} onSort={setSort} rowHeight={36}
              columns={[
                { id: 'area', header: 'Area', width: 120, sortable: true },
                { id: 'title', header: 'Page', width: 220, sortable: true, render: (r) => (r.path.includes(':') ? r.title : <Link to={r.path}>{r.title}</Link>) },
                { id: 'status', header: 'Status', width: 110, sortable: true, render: (r) => <Chip tone={TONE[r.status]}>{r.status}</Chip> },
                { id: 'doc', header: 'Spec', width: 200 },
                { id: 'usedComponents', header: 'Components used', width: 480, render: (r) => r.usedComponents.join(', ') },
              ]} />
          </div>) },
      ]} />
  );
}

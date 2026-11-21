import { useState } from 'react';
import { DataTable } from './index.jsx';

const base = Array.from({ length: 2000 }, (_, i) => ({ id: 'r' + i, name: `Item ${i}`, owner: ['Ada', 'Grace', 'Linus'][i % 3], n: (i * 7919) % 1000 }));
export const SortResizeEdit = () => {
  const [rows, setRows] = useState(base);
  const [sort, setSort] = useState(null);
  const sorted = sort ? rows.toSorted((a, b) => (a[sort.id] > b[sort.id] ? 1 : -1) * (sort.dir === 'asc' ? 1 : -1)) : rows;
  return (
    <div style={{ height: 360 }}>
      <DataTable label="Demo" rows={sorted} sort={sort} onSort={setSort} onCellEdit={(r, c, v) => setRows(rows.map((x) => (x === r ? { ...x, [c]: v } : x)))}
        columns={[{ id: 'name', header: 'Name', sortable: true, editable: true, width: 220 }, { id: 'owner', header: 'Owner', sortable: true }, { id: 'n', header: 'Score', sortable: true, width: 100 }]} />
    </div>
  );
};

export const AutoHeight = () => <DataTable autoHeight label="Auto" rows={[{ id: 'a', n: 'One' }, { id: 'b', n: 'Two' }]} columns={[{ id: 'n', header: 'Name', width: 200 }]} />;

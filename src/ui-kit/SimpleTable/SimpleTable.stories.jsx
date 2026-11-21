import { SimpleTable } from './index.jsx';

const cols = [{ id: 'name', header: 'Name' }, { id: 'n', header: 'Count', align: 'end' }];
export const Default = () => <SimpleTable label="Demo" columns={cols} rows={[{ id: 1, name: 'Alpha', n: 4 }, { id: 2, name: 'Beta', n: 12 }]} />;
export const Selectable = () => <SimpleTable label="Demo" columns={cols} selectedId={2} onRowClick={() => {}} rows={[{ id: 1, name: 'Alpha', n: 4 }, { id: 2, name: 'Beta', n: 12 }]} />;
export const Empty = () => <SimpleTable label="Demo" columns={cols} rows={[]} empty="Nothing here" />;

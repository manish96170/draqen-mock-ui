import { QuickFilter } from './index.jsx';

const ITEMS = [{ field: 'status', id: 'done', label: 'Done', group: 'Status', multi: false }, { field: 'label', id: 'bug', label: 'bug', group: 'Labels', multi: true }];
const search = (q) => ITEMS.filter((i) => i.label.toLowerCase().includes(q.toLowerCase()));
export const Basic = () => <QuickFilter search={search} onPick={() => {}} />;

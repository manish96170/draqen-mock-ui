import { FilterChips } from './index.jsx';

export const Basic = () => <FilterChips onClear={() => {}} onRemove={() => {}} filters={[{ id: '1', fieldLabel: 'Status', opLabel: 'is', valueLabel: 'Todo, In Progress' }, { id: '2', fieldLabel: 'Assignee', opLabel: 'is not', valueLabel: 'Ada' }]} />;

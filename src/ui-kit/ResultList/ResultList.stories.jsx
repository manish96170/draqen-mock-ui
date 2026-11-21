import { ResultList } from './index.jsx';

export const States = () => (
  <ResultList label="Test result" items={[
    { id: '1', ok: true, label: 'Priority is Urgent', detail: 'Value: Urgent' },
    { id: '2', ok: false, label: 'Team is Support', detail: 'Value: Platform' },
    { id: '3', ok: null, label: 'Delay 2 h', detail: 'Not evaluated: earlier condition failed' },
  ]} />
);

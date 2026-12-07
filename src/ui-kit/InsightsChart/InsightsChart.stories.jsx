import { InsightsChart } from './index.jsx';

const data = { buckets: [{ key: 'a', label: 'Todo', value: 5, by: { x: 3, y: 2 } }, { key: 'b', label: 'Done', value: 7, by: { x: 7 } }], segments: [{ key: 'x', label: 'High' }, { key: 'y', label: 'Low' }] };
export const Stacked = () => <InsightsChart data={data} caption="Issue count by status" />;
export const Clickable = () => <InsightsChart data={data} caption="Issue count by status" onPick={() => {}} footer={['2 unestimated']} />;

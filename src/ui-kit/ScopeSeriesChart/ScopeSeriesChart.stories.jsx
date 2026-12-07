import { ScopeSeriesChart } from './index.jsx';

const cats = [['completed', 'Done'], ['started', 'In progress'], ['unstarted', 'Todo']];
const steps = [3, 6, 9, 12].map((n, k) => ({ start: `2026-11-0${k + 1}`, label: `Week of 2026-11-0${k + 1}`, scope: n + 4, started: n + 1, completed: n - 2, canceled: 1, stock: { completed: n - 2, started: 3, unstarted: 4 + k } }));
export default { title: 'ScopeSeriesChart', component: ScopeSeriesChart };
export const BurnUp = () => <ScopeSeriesChart kind="burn_up" steps={steps} categories={cats} caption="Burn-up" footer={['Rollups can lag by about 3 minutes']} />;
export const Flow = () => <ScopeSeriesChart kind="flow" steps={steps} categories={cats} caption="Cumulative flow" />;

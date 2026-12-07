import { ScatterChart } from './index.jsx';

const slices = [{ key: 'a', label: 'Todo', n: 6, pct: { n: 6, p25: 2, p50: 4, p75: 6, p95: 9 } }, { key: 'b', label: 'Done', n: 3, pct: null }];
const points = Array.from({ length: 9 }, (_, k) => ({ id: `p${k}`, key: `E-${k + 1}`, title: `Issue ${k + 1}`, value: k + 1, sliceKey: k < 6 ? 'a' : 'b', segKey: k % 2 ? 'x' : 'y', segLabel: k % 2 ? 'Ada' : 'Lin' }));
const segments = [{ key: 'x', label: 'Ada' }, { key: 'y', label: 'Lin' }];
export default { title: 'ScatterChart', component: ScatterChart };
export const Default = () => <ScatterChart caption="Cycle time by status" points={points} slices={slices} segments={segments} overall={{ n: 9, p25: 3, p50: 5, p75: 7, p95: 8.6 }} overallN={9} pointCount={9} sampled={false} />;
export const Sampled = () => <ScatterChart caption="Cycle time by status" points={points} slices={slices} overall={null} overallN={9} pointCount={5000} sampled extras={3} />;

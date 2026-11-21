import { Chart, Kpi, SeriesChart } from './index.jsx';

const d = ['Todo', 'Doing', 'Review', 'Done'].map((l, i) => ({ id: l, label: l, value: [12, 7, 4, 20][i] }));
export const Bar = () => <Chart type="bar" data={d} label="Bar" />;
export const Line = () => <Chart type="line" data={d} label="Line" />;
export const Area = () => <Chart type="area" data={d} label="Area" />;
export const Donut = () => <Chart type="donut" data={d} label="Donut" onSelect={() => {}} />;
export const Empty = () => <Chart data={[]} label="Empty" />;
export const KpiTiles = () => <div style={{ display: 'flex', gap: 24 }}><Kpi value={42} label="Open" delta={8} /><Kpi value="3.2d" label="Cycle time" delta={-5} onClick={() => {}} /></div>;

const days = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
export const Burndown = () => <SeriesChart label="Burndown" labels={days} series={[{ id: 'i', label: 'Ideal', dashed: true, tone: 6, values: days.map((_, i) => 20 - i * 2.2) }, { id: 'a', label: 'Remaining', tone: 1, values: [20, 19, 17, 16, 12, 11, null, null, null, null] }]} />;
export const BurnUp = () => <SeriesChart label="Burn-up" labels={days} marker={{ index: 8, label: 'Target' }} series={[{ id: 's', label: 'Scope', tone: 3, values: [10, 10, 12, 12, 14, 14, 14, 15, 15, 15] }, { id: 'd', label: 'Done', tone: 2, values: [0, 1, 2, 4, 6, 8, 9, null, null, null] }]} />;
export const Velocity = () => <SeriesChart label="Velocity" labels={['C42', 'C43', 'C44', 'C45']} series={[{ id: 'v', label: 'Completed', bars: true, tone: 1, values: [18, 22, 15, 24] }]} />;

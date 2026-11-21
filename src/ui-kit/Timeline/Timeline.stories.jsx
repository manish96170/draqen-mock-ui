import { useState } from 'react';
import { Timeline } from './index.jsx';

const base = [
  { id: 'a', name: 'Mobile revamp', label: 'Mobile revamp', start: '2026-10-01', end: '2026-12-10', progress: 60, markers: [{ date: '2026-11-15', label: 'Beta' }] },
  { id: 'b', name: 'Billing v2', label: 'Billing v2', start: '2026-11-20', end: '2027-01-20', progress: 20, tone: 'warning' },
  { id: 'c', name: 'Shared (read only)', label: 'Shared', start: '2026-11-01', end: '2027-02-01', progress: 90, tone: 'success', locked: true },
];
export const Default = () => { const [r, set] = useState(base); return <Timeline label="Roadmap" today="2026-11-18" rows={r} deps={[{ from: 'a', to: 'b' }]} onChange={(id, p) => set(r.map((x) => (x.id === id ? { ...x, ...p } : x)))} />; };
export const DependencyConflict = () => <Timeline label="Conflict" today="2026-11-18" rows={base.map((r) => (r.id === 'b' ? { ...r, start: '2026-11-01' } : r))} deps={[{ from: 'a', to: 'b' }]} />;
export const ReadOnlyYear = () => <Timeline label="Year" zoom="year" today="2026-11-18" rows={base} />;
export const MonthZoom = () => <Timeline label="Month" zoom="month" today="2026-11-18" rows={base} onChange={() => {}} />;
export const Empty = () => <Timeline label="Empty" today="2026-11-18" rows={[]} />;

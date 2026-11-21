import { useState } from 'react';
import { HealthChip, HealthPicker } from './index.jsx';

export const All = () => <div style={{ display: 'flex', gap: 8 }}>{['on_track', 'at_risk', 'off_track', null].map((h) => <HealthChip key={h} value={h} />)}</div>;
export const Picker = () => { const [v, s] = useState('at_risk'); return <HealthPicker value={v} onChange={s} />; };
export const Disabled = () => <HealthPicker value="on_track" onChange={() => {}} disabled />;

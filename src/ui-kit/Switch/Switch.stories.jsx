import { useState } from 'react';
import { Switch } from './index.jsx';

export const States = () => { const [v, s] = useState(true); return <div style={{ display: 'grid', gap: 8 }}><Switch checked={v} onChange={s} label="Enabled" /><Switch label="Off" /><Switch disabled checked label="Disabled" /></div>; };
export const NativeSwitchAttribute = States;

import { useState } from 'react';
import { SnoozeMenu, wakeText } from './index.jsx';

export const Default = () => { const [s, setS] = useState(null); return <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><SnoozeMenu title="Fix rounding" snooze={s} onSnooze={setS} /><span>{s ? wakeText(s) : 'Not snoozed'}</span></div>; };

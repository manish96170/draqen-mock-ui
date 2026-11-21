import { useState } from 'react';
import { SmartValueInput } from './index.jsx';

const VALUES = [
  { id: 'issue.key', sample: 'DQ-123' }, { id: 'issue.title', sample: 'Refund fails' },
  { id: 'issue.assignee.name', sample: 'Ada Lovelace' }, { id: 'now', sample: '2026-11-18 10:00' },
];
export const Single = () => { const [v, s] = useState('Hello {{issue.key}}'); return <div style={{ width: 360 }}><SmartValueInput label="Message" value={v} onChange={s} values={VALUES} /></div>; };
export const Multiline = () => { const [v, s] = useState('{{'); return <div style={{ width: 360 }}><SmartValueInput label="Body" multiline value={v} onChange={s} values={VALUES} /></div>; };

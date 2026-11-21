import { useState } from 'react';
import { DatePicker } from './index.jsx';

export const Basic = () => { const [v, s] = useState('2026-11-20'); return <DatePicker value={v} onChange={s} />; };

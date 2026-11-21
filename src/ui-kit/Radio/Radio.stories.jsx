import { useState } from 'react';
import { RadioGroup } from './index.jsx';

export const Basic = () => { const [v, s] = useState('a'); return <RadioGroup label="Mode" value={v} onChange={s} options={[{ id: 'a', label: 'List' }, { id: 'b', label: 'Board' }, { id: 'c', label: 'Off', disabled: true }]} />; };

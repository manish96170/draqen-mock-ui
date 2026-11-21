import { useState } from 'react';
import { Select } from './index.jsx';

export const Basic = () => { const [v, s] = useState('en'); return <div style={{ width: 200 }}><Select aria-label="Language" value={v} onChange={s} options={[{ id: 'en', label: 'English' }, { id: 'es', label: 'Español' }, { id: 'fr', label: 'Français' }]} /></div>; };

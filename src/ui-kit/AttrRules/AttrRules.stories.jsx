import { useState } from 'react';
import { AttrRules, DEFAULT_RULES } from './index.jsx';

export const Default = () => { const [v, setV] = useState(DEFAULT_RULES); return <AttrRules value={v} onChange={setV} />; };
export const WithErrors = () => { const [v, setV] = useState('src/** review-test\nlonely-pattern\nweird $$ attr'); return <AttrRules value={v} onChange={setV} />; };

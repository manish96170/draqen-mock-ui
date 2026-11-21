import { useState } from 'react';
import { SettingsLayout } from './index.jsx';

const groups = [
  { id: 'ws', label: 'Workspace', items: [{ id: 'a', label: 'General', href: '#/a' }, { id: 'b', label: 'Blueprints', href: '#/b', lock: 'Enterprise plan' }] },
  { id: 'acc', label: 'Members and access', items: [{ id: 'c', label: 'Members', href: '#/c', active: true }, { id: 'd', label: 'Roles', href: '#/d' }] },
];
export const Default = () => <div style={{ height: 320 }}><SettingsLayout groups={groups}>Content</SettingsLayout></div>;
export const WithSearch = () => { const [q, setQ] = useState(''); return <div style={{ height: 320 }}><SettingsLayout groups={groups} query={q} onQuery={setQ}>Content</SettingsLayout></div>; };
export const Empty = () => <div style={{ height: 200 }}><SettingsLayout groups={[]} onQuery={() => {}}>Content</SettingsLayout></div>;

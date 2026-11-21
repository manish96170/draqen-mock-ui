import { useState } from 'react';
import { ShareDialog } from './index.jsx';

const targets = { person: [{ id: 'm1', label: 'Ada' }], group: [], role: [], team: [{ id: 't1', label: 'Engineering' }], customer: [] };
const Demo = (p) => { const [item, set] = useState({ name: 'My view', grants: [], link: null }); return <ShareDialog open onClose={() => {}} item={item} targets={targets} onSave={(x) => set({ ...item, ...x })} {...p} />; };
export const Default = () => <Demo />;
export const ReadOnly = () => <Demo readOnly />;
export const WithExtra = () => <Demo extra={<p>Schedule form slot</p>} />;

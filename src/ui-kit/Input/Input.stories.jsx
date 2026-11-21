import { Input } from './index.jsx';

export const States = () => <div style={{ display: 'grid', gap: 8, width: 280 }}><Input placeholder="Default" aria-label="a" /><Input invalid defaultValue="Invalid" aria-label="b" /><Input disabled defaultValue="Disabled" aria-label="c" /></div>;

import { ProgressBar } from './index.jsx';

export const States = () => <div style={{ width: 300, display: 'grid', gap: 12 }}><ProgressBar value={40} label="Upload" /><ProgressBar value={100} tone="success" label="Done" /><ProgressBar label="Loading" /></div>;

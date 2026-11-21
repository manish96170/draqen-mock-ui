import { useState } from 'react';
import { CommitFilter, CommitBanner } from './index.jsx';

const commits = [{ sha: 'a1b2c3d', title: 'Add stub for attempt flow' }, { sha: 'b2c3d4e', title: 'Cover retry paths' }, { sha: 'c3d4e5f', title: 'Fix review comments' }];
export const Default = () => { const [v, setV] = useState({ from: 0, to: 1 }); return <div style={{ display: 'grid', gap: 8 }}><CommitFilter commits={commits} value={v} onChange={setV} /><CommitBanner value={v} commits={commits} onClear={() => setV(null)} /></div>; };

import { SyncStatus } from './index.jsx';

const labels = { title: 'Pending changes', offline: 'Offline', syncing: 'Syncing', conflicts: 'Conflicts', empty: 'Nothing queued', queued: 'Queued', conflict: 'Changed by someone else', failed: 'Failed', keepMine: 'Keep mine', takeTheirs: 'Take theirs', discard: 'Discard' };
const noop = () => {};
export const OfflineQueued = () => <SyncStatus offline items={[{ id: '1', label: 'ENG-1 status', status: 'queued' }]} labels={labels} onResolve={noop} onDiscard={noop} />;
export const Conflict = () => <SyncStatus offline={false} items={[{ id: '1', label: 'ENG-1 priority', status: 'conflict', detail: 'Now Urgent (yours: Low)' }]} labels={labels} onResolve={noop} onDiscard={noop} />;
export const Failed = () => <SyncStatus offline={false} items={[{ id: '1', label: 'ENG-2 title', status: 'failed' }]} labels={labels} onResolve={noop} onDiscard={noop} />;

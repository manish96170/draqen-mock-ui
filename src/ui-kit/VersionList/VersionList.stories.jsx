import { VersionList } from './index.jsx';

const v = [3, 2, 1].map((n) => ({ id: `v${n}`, n, by: 'Ada Lovelace', at: '2026-11-1' + n + 'T10:00:00Z', summary: n === 1 ? 'Created' : 'Changed filter' }));
export const Default = () => <VersionList versions={v} onRestore={() => {}} />;
export const RestoreDisabled = () => <VersionList versions={v} canRestore={false} />;
export const Empty = () => <VersionList versions={[]} />;

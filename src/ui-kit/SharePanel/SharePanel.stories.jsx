import { useState } from 'react';
import { SharePanel } from './index.jsx';

const targets = { person: [{ id: 'm1', label: 'Ada Lovelace' }], group: [{ id: 'g1', label: 'On-call' }], role: [{ id: 'r1', label: 'Developer' }], team: [{ id: 't1', label: 'Engineering' }], customer: [{ id: 'c1', label: 'Globex' }] };
const Demo = (p) => { const [g, s] = useState(p.grants || []); return <SharePanel targets={targets} grants={g} onChange={s} {...p} />; };
export const Empty = () => <Demo />;
export const WithGrants = () => <Demo grants={[{ id: 'a', type: 'team', targetId: 't1', label: 'Engineering', right: 'edit' }, { id: 'b', type: 'workspace', targetId: 'all', label: 'Everyone', right: 'view' }]} />;
export const WithLink = () => <Demo link={{ url: 'https://app.test/s/abc123', expiresInDays: 7, restrictCustomer: 'Globex' }} />;
export const LinkLocked = () => <Demo canLink={false} lockedNote={<em>Share links need Pro</em>} />;
export const ReadOnly = () => <Demo readOnly grants={[{ id: 'a', type: 'person', targetId: 'm1', label: 'Ada Lovelace', right: 'view' }]} />;

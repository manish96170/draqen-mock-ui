import { useState } from 'react';
import { PermissionMatrix } from './index.jsx';

const rows = [{ id: 'issues', label: 'Issues', children: [{ id: 'issue.read', label: 'issue.read' }, { id: 'issue.create', label: 'issue.create' }] }, { id: 'billing', label: 'Billing', children: [{ id: 'billing.view', label: 'billing.view' }] }];
const cols = [{ id: 'dev', label: 'Developer' }, { id: 'viewer', label: 'Viewer' }, { id: 'owner', label: 'Owner', locked: true }];
const init = { 'issue.read:dev': { state: 'allow' }, 'issue.create:dev': { state: 'allow', cond: 'own only' }, 'issue.create:viewer': { state: 'deny' } };

function Demo(props) {
  const [v, setV] = useState(init);
  const onSet = (ids, col, state) => setV((p) => ({ ...p, ...Object.fromEntries(ids.map((i) => [`${i}:${col}`, { state }])) }));
  return <PermissionMatrix rows={rows} cols={cols} value={v} onSet={onSet} label="Permissions" {...props} />;
}
export const Default = () => <Demo />;
export const ReadOnly = () => <Demo readOnly />;
export const WithChanges = () => <Demo changedKeys={new Set(['issue.read:dev'])} />;

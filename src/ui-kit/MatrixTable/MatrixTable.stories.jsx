import { useState } from 'react';
import { MatrixTable } from './index.jsx';

export const Permissions = () => {
  const [v, s] = useState({ 'dev:view': true, 'dev:edit': true });
  const rows = [{ id: 'dev', label: 'Developer' }, { id: 'qa', label: 'QA', source: 'inherited' }, { id: 'adm', label: 'Admin', locked: true, source: 'locked' }];
  return <MatrixTable label="Permissions" rows={rows} cols={[{ id: 'view', label: 'View' }, { id: 'edit', label: 'Edit' }, { id: 'delete', label: 'Delete' }]} value={v}
    onToggle={(r, c, x) => s({ ...v, [`${r}:${c}`]: x })} />;
};

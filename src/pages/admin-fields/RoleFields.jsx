import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';

const ROWS = [
  { id: 'developer', name: 'Developer', allowed: ['developer', 'dev-lead'], def: 'Team role default' },
  { id: 'devlead', name: 'Dev lead', allowed: ['dev-lead'], def: 'Team role default' },
  { id: 'product', name: 'Product lead', allowed: ['pm'], def: 'None' },
];

export function RoleFields() {
  return (
    <>
      <Banner tone="info">Role fields are user fields restricted to members holding a role. Their defaults come from the team role defaults.</Banner>
      <DataTable autoHeight label="Role fields" rows={ROWS} rowHeight={40} columns={[
        { id: 'name', header: 'Role field', width: 200 },
        { id: 'allowed', header: 'Allowed roles', width: 280, render: (r) => r.allowed.map((a) => <Chip key={a}>{a}</Chip>) },
        { id: 'def', header: 'Default from', width: 200 },
      ]} />
    </>
  );
}

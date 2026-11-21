import { Drawer } from '../../ui-kit/Drawer/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { ASSIGNMENTS } from '../../data/seeds/access.js';

/** Per-member scoped assignments panel (workspace / team / project / customer, with expiry). */
export function Assignments({ member, onClose }) {
  const rows = member ? [{ id: 'base', scope: 'Workspace', target: 'Acme Robotics', role: member.role, expires: member.expires || null }, ...ASSIGNMENTS.slice(1)] : [];
  return (
    <Drawer open={!!member} onClose={onClose} width={560} title={`Scoped assignments: ${member?.name || ''}`} footer={<Button variant="primary" onClick={onClose}>Done</Button>}>
      <Stack dir="col" align="stretch" gap="5">
        <Banner tone="info">Assignments add roles at a scope. The effective permission is the union, explicit Deny wins.</Banner>
        <Stack dir="col" align="stretch" height="220px">
          <DataTable label="Assignments" rows={rows} rowHeight={36} columns={[
            { id: 'scope', header: 'Scope', width: 90 }, { id: 'target', header: 'Target', width: 140 },
            { id: 'role', header: 'Role', width: 120, render: (r) => <Chip>{r.role}</Chip> },
            { id: 'expires', header: 'Expires', width: 100, render: (r) => r.expires || 'Never' }]} />
        </Stack>
        <Button icon="plus">Add assignment</Button>
      </Stack>
    </Drawer>
  );
}

import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';

const TONE = { active: 'success', invited: 'accent', suspended: 'danger' };
const TYPE_TONE = { internal: 'neutral', customer: 'accent', guest: 'warning' };

/** DataTable columns for members; `act` supplies menu handlers. */
export const memberColumns = (act) => [
  { id: 'name', header: 'Name', width: 240, sortable: true, render: (m) => <><Avatar name={m.name} id={m.id} size={20} /> {m.name}</> },
  { id: 'email', header: 'Email', width: 220, sortable: true },
  { id: 'role', header: 'Role', width: 140, sortable: true },
  { id: 'type', header: 'Type', width: 100, render: (m) => <Chip tone={TYPE_TONE[m.type]}>{m.type}</Chip> },
  { id: 'status', header: 'Status', width: 110, sortable: true, render: (m) => <Chip tone={TONE[m.status]}>{m.status}</Chip> },
  { id: 'teamNames', header: 'Teams / organisation', width: 200 },
  { id: 'lastActive', header: 'Last active', width: 110, render: (m) => m.lastActive || (m.expires ? `expires ${m.expires}` : '-') },
  { id: 'actions', header: '', width: 56, render: (m) => (
    <Menu label={`Actions for ${m.name}`} trigger={<IconButton icon="more" label={`Actions for ${m.name}`} />} items={[
      { id: 'role', label: 'Change role', onSelect: () => act.role(m) },
      { id: 'assign', label: 'Scoped assignments', onSelect: () => act.assign(m) },
      { id: 'why', label: 'Why-can\'t-I explainer', onSelect: () => act.why(m) },
      { id: 'resend', label: 'Resend invitation', disabled: m.status !== 'invited', onSelect: () => act.resend(m) },
      { id: 'sus', label: m.status === 'suspended' ? 'Reactivate' : 'Suspend', onSelect: () => act.suspend(m) },
      { id: 'rm', label: 'Remove', danger: true, onSelect: () => act.remove(m) }]} /> ) },
];

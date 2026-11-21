import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { ROLE_COLS } from '../../data/seeds/access.js';

/** Change role; customers/guests can never receive internal roles (ADR-008 hard check). */
export function RoleDialog({ member, onClose, onSave }) {
  const [role, setRole] = useState(member?.role);
  const kind = member?.type === 'internal' ? 'internal' : member?.type;
  const options = ROLE_COLS.filter((r) => r.type === kind).map((r) => ({ id: r.label, label: r.label }));
  return (
    <Dialog open={!!member} onClose={onClose} title={`Change role: ${member?.name || ''}`} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={() => { onSave(member.id, role); onClose(); }}>Save</Button></>}>
      {member?.type !== 'internal' && <Banner tone="warning">{member?.type} members can only hold {member?.type} roles.</Banner>}
      <FormField label="Role"><Select value={role} onChange={setRole} options={options.length ? options : [{ id: member?.role, label: member?.role }]} /></FormField>
    </Dialog>
  );
}

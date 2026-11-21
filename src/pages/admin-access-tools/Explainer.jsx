import { useState } from 'react';
import { useSelector } from 'react-redux';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { sel } from '../../store/selectors.js';
import { PERM_GROUPS } from '../../data/seeds/access.js';
import { explain } from './explain.js';

const ATOMS = PERM_GROUPS.flatMap((g) => g.children.map((c) => ({ id: c.id, label: c.id })));

/** Why-can't-I explainer: grants/denies, scope chain, deciding role/override; copyable for support. */
export function Explainer({ initialUser }) {
  const toast = useToast();
  const members = useSelector(sel.members.selectAll);
  const [user, setUser] = useState(initialUser || 'm-2');
  const [atom, setAtom] = useState('issue.delete');
  const m = members.find((x) => x.id === user) || members[0];
  const r = m ? explain(m.role, atom) : null;
  const text = r ? `${m.name} (${m.role}) -> ${atom}: ${r.allowed ? 'ALLOWED' : 'DENIED'}\n${r.chain.map((c) => `- ${c.source}: ${c.text}`).join('\n')}` : '';
  return (
    <SectionCard title="Why can't I?" description="Explains which role or override decided a permission." actions={<Button onClick={() => { navigator.clipboard?.writeText(text); toast.push({ title: 'Copied for support' }); }}>Copy</Button>}>
      <Stack dir="col" align="stretch" gap="5">
        <Stack wrap gap="5">
          <FormField label="Member"><Select value={user} onChange={setUser} options={members.map((x) => ({ id: x.id, label: `${x.name} (${x.role})` }))} /></FormField>
          <FormField label="Permission"><Select value={atom} onChange={setAtom} options={ATOMS} /></FormField>
        </Stack>
        {r && <Banner tone={r.allowed ? 'success' : 'danger'} title={r.allowed ? 'Allowed' : 'Denied'}>Scope chain: workspace &gt; team &gt; project &gt; issue type. Explicit deny wins.</Banner>}
        {r?.chain.map((c, i) => <Stack key={i}><Chip tone={c.effect === 'deny' ? 'danger' : c.effect === 'allow' ? 'success' : 'neutral'}>{c.effect}</Chip><b>{c.source}</b><span>{c.text}</span></Stack>)}
      </Stack>
    </SectionCard>
  );
}

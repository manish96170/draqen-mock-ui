import { PreferencesPage } from '../../templates/index.js';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { ProviderIcon } from '../../ui-kit/ProviderIcon/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { usePersistentState } from '../../store/usePersistentState.js';

const TONE = { linked: 'success', expired: 'warning', not_linked: 'neutral', later: 'neutral' };
const LABEL = { linked: 'Linked', expired: 'Expired', not_linked: 'Not linked', later: 'After first release' };

export default function PreferencesConnected() {
  const [rows, setRows] = usePersistentState('preferences-connected.rows', SEEDS.structure.connected);
  const set = (id, linked) => setRows((r) => r.map((x) => (x.id === id ? { ...x, linked, identity: linked === 'linked' ? x.identity || 'you' : x.identity } : x)));
  const shown = rows.filter((x) => x.installed);
  return (
    <PreferencesPage title="Connected accounts" description="Personal links to other tools. Slack and Teams rows appear only when the workspace installed that integration.">
      <SectionCard title="Chat">
        <Stack dir="col" align="stretch" gap="3">
          {shown.filter((x) => x.id === 'slack' || x.id === 'teams').map((x) => <Row key={x.id} x={x} set={set} />)}
        </Stack>
        <Banner tone="info">Link starts the provider's consent flow and returns here. Only your display name is shown. Unlinking stops notifications to that chat.</Banner>
      </SectionCard>
      <SectionCard title="Code providers"><Stack dir="col" align="stretch" gap="3">{shown.filter((x) => x.id === 'gitlab' || x.id === 'github').map((x) => <Row key={x.id} x={x} set={set} />)}</Stack></SectionCard>
      <SectionCard title="Calendar"><Stack dir="col" align="stretch" gap="3">{shown.filter((x) => x.id === 'calendar').map((x) => <Row key={x.id} x={x} set={set} />)}</Stack></SectionCard>
    </PreferencesPage>
  );
}

function Row({ x, set }) {
  return (
    <Stack gap="3" align="center" role="group" aria-label={x.name}>
      {x.id === 'gitlab' || x.id === 'github' ? <ProviderIcon provider={x.id} /> : <Icon name={x.id === 'calendar' ? 'calendar' : 'users'} size={16} />}
      <b style={{ minWidth: 140 }}>{x.name}</b>
      <span style={{ flex: 1 }}>{x.identity ? x.identity : x.hint}</span>
      <Chip tone={TONE[x.linked]}>{LABEL[x.linked]}</Chip>
      {x.linked === 'linked' ? <Button size="sm" onClick={() => set(x.id, 'not_linked')}>Unlink {x.name}</Button> : x.linked === 'later' ? null : <Button size="sm" variant="primary" onClick={() => set(x.id, 'linked')}>{x.linked === 'expired' ? 'Relink' : 'Link'} {x.name}</Button>}
    </Stack>
  );
}

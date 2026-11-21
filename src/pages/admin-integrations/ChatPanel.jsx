import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { TextConditions } from '../../ui-kit/TextConditions/index.jsx';
import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { SmartValueInput } from '../../ui-kit/SmartValueInput/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const S = SEEDS.integrations;
const FIELDS = [{ id: 'title', label: 'Title' }, { id: 'description', label: 'Description' }];
const FILTERS = [{ id: 'priority', label: 'Priority', options: ['Urgent', 'High', 'Medium', 'Low'].map((p) => ({ id: p, label: p })) }, { id: 'label', label: 'Label', options: ['billing', 'bug', 'vip'].map((p) => ({ id: p, label: p })) }];
export function ChatPanel() {
  const toast = useToast();
  const [route, setRoute] = useState(S.routes[0]);
  const [filters, setFilters] = useState([]);
  const [msg, setMsg] = useState('{{issue.key}} {{issue.title}} ({{issue.priority}})');
  return (
    <Stack dir="col" gap="5" align="stretch">
      <Banner tone="info" title="Channel tags.">Mark a channel #internal or #customer. Internal comments are never posted to #customer channels. Slack Connect channels are flagged external.</Banner>
      <SectionCard title="Channel routing" description="Post to channels when text matches. Stored as a normal rule with owner and run history.">
        <Stack dir="col" gap="4" align="stretch">
          <Stack gap="2" wrap>{S.routes.map((r) => <Chip key={r.id} tone={r.id === route.id ? 'accent' : 'neutral'} onClick={() => setRoute(r)}>{r.name}</Chip>)}</Stack>
          <TextConditions value={route} onChange={(v) => setRoute({ ...route, ...v })} fields={FIELDS} />
          <FilterBuilder fields={FILTERS} value={filters} onChange={setFilters} />
          <FormField label="Post to"><Select options={S.channels.map((c) => ({ id: c, label: c }))} value={route.target} onChange={(target) => setRoute({ ...route, target })} /></FormField>
          <SmartValueInput multiline label="Message template" value={msg} onChange={setMsg} values={SEEDS.automation.smartValues} />
          <Stack gap="3"><Button onClick={() => toast.push({ title: `Test message sent to ${route.target}`, kind: 'success' })}>Send test message</Button><Button variant="primary" onClick={() => toast.push({ title: 'Route saved', kind: 'success' })}>Save route</Button></Stack>
        </Stack>
      </SectionCard>
    </Stack>
  );
}

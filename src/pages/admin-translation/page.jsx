import { SettingsPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { UsageMeter } from '../../ui-kit/UsageMeter/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Chart } from '../../ui-kit/Chart/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { GlossaryEditor, Tester } from './Glossary.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'Data', label: 'Translation', order: 60, feature: null, perm: 'admin.data' };
const PRIV = [['workspace', 'Allow sending text to providers for this workspace'], ['customer', 'Allow translating customer-visible text'], ['secure', 'Block translation of items at high security levels']];

export default function AdminTranslationPage() {
  const t = useT();
  const d = SEEDS.adminData;
  const [entries, setEntries] = usePersistentState('admin-translation.entries', d.glossary);
  const [privacy, setPrivacy] = usePersistentState('admin-translation.privacy', { workspace: true, customer: true, secure: true });
  const [prov, setProv] = usePersistentState('admin-translation.prov', d.providers);
  const total = d.providers.reduce((n, p) => n + p.used, 0);
  return (
    <SettingsPage title="Translation" description={`Providers, glossary and privacy for translated ${t.term('issue')} text.`}
      sections={[
        { id: 'providers', title: 'Providers and budgets', content: <SimpleTable label="Providers" rows={prov} columns={[{ id: 'name', header: 'Provider' },
          { id: 'on', header: 'On', render: (r) => <Switch checked={r.on} label={`${r.name} enabled`} onChange={(v) => setProv(prov.map((p) => (p.id === r.id ? { ...p, on: v } : p)))} /> },
          { id: 'budget', header: 'Monthly budget (chars)', render: (r) => <Input type="number" aria-label={`${r.name} budget`} defaultValue={r.budget} /> },
          { id: 'use', header: 'Used', render: (r) => (r.budget ? <UsageMeter label={r.name} used={r.used} limit={r.budget} /> : `${r.used.toLocaleString()} (no cap)`) },
          { id: 't', header: '', render: (r) => <Button size="sm" disabled={!r.on}>Test</Button> }]} /> },
        { id: 'glossary', title: 'Glossary', description: 'Keep a term untouched or replace it per language.', content: <GlossaryEditor entries={entries} setEntries={setEntries} /> },
        { id: 'tester', title: 'Applied terms tester', content: <Tester entries={entries} /> },
        { id: 'privacy', title: 'Privacy', content: <Stack dir="col" gap="3" align="start">{PRIV.map(([k, label]) => <Switch key={k} checked={privacy[k]} label={label} onChange={(v) => setPrivacy({ ...privacy, [k]: v })} />)}</Stack> },
        { id: 'usage', title: 'Usage', description: `${total.toLocaleString()} characters this month`, content: <Chart type="bar" label="Characters per month (thousands)" data={d.translateUsage.map(([label, value]) => ({ id: label, label, value }))} /> },
      ]} />
  );
}

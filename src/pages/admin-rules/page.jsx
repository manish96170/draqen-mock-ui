import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { DraftPublishBar } from '../../ui-kit/DraftPublishBar/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { UsageMeter } from '../../ui-kit/UsageMeter/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { RulesList } from './RulesList.jsx';
import { RuleEditor } from './RuleEditor.jsx';
import { TestPanel } from './TestPanel.jsx';
import { RunHistory } from './RunHistory.jsx';
import { Gates } from './Gates.jsx';
import { Templates } from './Templates.jsx';
import { Incoming } from './Incoming.jsx';
import { UsagePanel } from './UsagePanel.jsx';
import { blankRule } from './testRun.js';
import { usePersistentState } from '../../store/usePersistentState.js';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useCommands } from '../../shell/commands.jsx';

export const settings = { group: 'Automation', label: 'Rules and gates', order: 10, feature: 'automation', perm: 'admin.automation' };
const TABS = [['rules', 'Rules'], ['gates', 'Gates'], ['history', 'Run history'], ['templates', 'Templates'], ['incoming', 'Incoming webhooks'], ['usage', 'Limits and usage']].map(([id, label]) => ({ id, label }));
const u = SEEDS.automation.usage;

export default function AdminRulesPage() {
  const [tab, setTab] = useState('rules');
  const [rules, setRules] = usePersistentState('admin-rules.rules', SEEDS.automation.rules);
  const [draft, setDraft] = useState(null);
  const [delegate, setDelegate] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const toast = useToast();
  const editing = !!draft;
  const saveDraft = () => toast.push({ title: 'Draft saved' });
  const publish = () => { setRules((l) => (draft.id ? l.map((r) => (r.id === draft.id ? { ...r, ...draft, state: 'published' } : r)) : [...l, { ...draft, id: `r-${l.length + 1}`, lastRun: 'Never', result: 'skipped', failures: 0, state: 'published' }])); setDraft(null); toast.push({ title: 'Rule published', kind: 'success' }); };
  useKeyScope(editing ? 'rule-editor' : 'global');
  useAction('rule.test', () => setTestOpen((v) => !v));
  useAction('rule.save', saveDraft);
  useAction('rule.publish', () => draft && publish());
  useCommands(editing ? [{ id: 'rule-test', label: 'Test rule', group: 'Rule editor', shortcut: 'T', run: () => setTestOpen(true) }, { id: 'rule-save', label: 'Save draft', group: 'Rule editor', shortcut: 'Mod+S', run: saveDraft },
    { id: 'rule-publish', label: 'Publish rule', group: 'Rule editor', shortcut: 'Mod+Shift+Enter', run: publish }] : [], [editing, draft]);
  if (draft) {
    return (
      <ListPage title={draft.id ? `Edit rule: ${draft.name}` : 'New rule'} subtitle="Draft: nothing is live until you publish" actions={<><Button icon="bolt" kbd="T" onClick={() => setTestOpen((v) => !v)} aria-expanded={testOpen}>Test</Button><Button kbd="⌘S" onClick={saveDraft}>Save draft</Button><Button onClick={() => setDraft(null)}>Close editor</Button></>}
        footer={<DraftPublishBar dirty changes={1} onDiscard={() => setDraft(null)} onPublish={publish} labels={{ publish: 'Publish (⌘⇧↵)' }} />}>
        <Stack gap="5" align="start"><RuleEditor rule={draft} onChange={setDraft} />{testOpen && <Stack dir="col" align="stretch"><TestPanel rule={draft} /></Stack>}</Stack>
      </ListPage>
    );
  }
  return (
    <ListPage title="Rules and gates" subtitle={`${rules.length} rules`} actions={<Button variant="primary" icon="plus" onClick={() => setDraft(blankRule())}>New rule</Button>}
      toolbar={<Tabs label="Rules sections" tabs={TABS} value={tab} onChange={setTab} />}
      banner={<UsageMeter label="Monthly rule runs" used={u.used} limit={u.limit} unit="runs" />}>
      <TabPanel id="rules" value={tab}><RulesList rules={rules} delegate={delegate} onDelegate={setDelegate} onOpen={(r) => setDraft({ ...blankRule(), ...r })} onToggle={(id, enabled) => setRules((l) => l.map((r) => (r.id === id ? { ...r, enabled } : r)))} /></TabPanel>
      <TabPanel id="gates" value={tab}><Gates /></TabPanel>
      <TabPanel id="history" value={tab}><RunHistory rules={rules} /></TabPanel>
      <TabPanel id="templates" value={tab}><Templates onUse={(t) => setDraft({ ...blankRule(), name: t.name, trigger: t.trigger })} onImport={() => toast.push({ title: 'Choose a JSON file (mock)' })} onExport={() => toast.push({ title: 'Exported rules.json (mock)' })} /></TabPanel>
      <TabPanel id="incoming" value={tab}><Incoming rules={rules} /></TabPanel>
      <TabPanel id="usage" value={tab}><UsagePanel /></TabPanel>
    </ListPage>
  );
}

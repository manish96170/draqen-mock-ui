import { useState } from 'react';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { runGlossary } from './protect.js';

const MODES = [{ id: 'keep', label: 'Keep as is' }, { id: 'replace', label: 'Replace per language' }];
const LANGS = [{ id: 'es', label: 'Español' }, { id: 'fr', label: 'Français' }];

export function GlossaryEditor({ entries, setEntries }) {
  const [lang, setLang] = useState('es');
  const upd = (id, patch) => setEntries(entries.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  return (
    <Stack dir="col" gap="3" align="stretch">
      <Tabs label="Language" tabs={LANGS} value={lang} onChange={setLang} />
      <SimpleTable label="Glossary" rows={entries} columns={[
        { id: 'term', header: 'Term', render: (r) => <Input aria-label="Term" value={r.term} onChange={(e) => upd(r.id, { term: e.target.value })} /> },
        { id: 'mode', header: 'Mode', render: (r) => <Select aria-label={`Mode for ${r.term}`} value={r.mode} options={MODES} onChange={(v) => upd(r.id, { mode: v })} /> },
        { id: 'text', header: `Text (${lang})`, render: (r) => <Input aria-label={`${lang} text for ${r.term}`} disabled={r.mode === 'keep'} value={r.mode === 'keep' ? r.term : r.lang[lang]} onChange={(e) => upd(r.id, { lang: { ...r.lang, [lang]: e.target.value } })} /> }]} />
    </Stack>
  );
}

export function Tester({ entries }) {
  const [text, setText] = useState('Draqen sprint fails for ENG-12 and {{user}} in the backlog <b>now</b> @ana');
  const [lang, setLang] = useState('es');
  const r = runGlossary(text, entries, lang);
  return (
    <Stack dir="col" gap="3" align="stretch">
      <FormField label="Text to test"><Textarea value={text} onChange={(e) => setText(e.target.value)} /></FormField>
      <FormField label="Target language"><Select value={lang} options={LANGS} onChange={setLang} /></FormField>
      <CodeBlock label="1. Placeholders protected" code={r.protectedText} />
      <CodeBlock label="2. Translated (mock provider)" code={r.translated} />
      <CodeBlock label="3. Placeholders restored" code={r.restored} />
    </Stack>
  );
}

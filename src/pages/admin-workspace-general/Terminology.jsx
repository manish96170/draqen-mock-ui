import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SplitPane } from '../../ui-kit/SplitPane/index.jsx';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { TERM_KEYS, TERMS } from '../../i18n/terms.js';

export function TermEditor({ terms, setTerms }) {
  const set = (k, i, v) => setTerms({ ...terms, [k]: terms[k].map((x, j) => (j === i ? v : x)) });
  const rows = TERM_KEYS.map((k) => ({ id: k, def: TERMS.en[k][0] }));
  return (
    <DataTable autoHeight label="Terminology" rows={rows} rowHeight={40} columns={[
      { id: 'id', header: 'Term', width: 140 },
      { id: 'def', header: 'Default', width: 140 },
      { id: 'one', header: 'Singular', width: 200, render: (r) => <Input aria-label={`${r.id} singular`} value={terms[r.id][0]} onChange={(e) => set(r.id, 0, e.target.value)} /> },
      { id: 'other', header: 'Plural', width: 200, render: (r) => <Input aria-label={`${r.id} plural`} value={terms[r.id][1]} onChange={(e) => set(r.id, 1, e.target.value)} /> },
    ]} />
  );
}

export function TermPreview({ terms }) {
  const w = (k, p) => terms[k][p ? 1 : 0];
  return (
    <SplitPane sideWidth={320} sideLabel="Terminology preview" side={
      <SectionCard title="Preview">
        <PropertyRow label={w('status')}>In Progress</PropertyRow>
        <PropertyRow label={w('priority')}>High</PropertyRow>
        <PropertyRow label={w('cycle')}>{w('cycle')} 12</PropertyRow>
        <PropertyRow label={w('label', true)}>Bug, Feature</PropertyRow>
      </SectionCard>}>
      <SectionCard title={`${w('team')} Engineering · ${w('issue', true)}`}>
        <p>ENG-12 · A sample {w('issue').toLowerCase()} under {w('project').toLowerCase()} Atlas, {w('milestone').toLowerCase()} Beta for {w('customer').toLowerCase()} Acme.</p>
      </SectionCard>
    </SplitPane>
  );
}

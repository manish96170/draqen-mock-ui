import { Chip } from '../ui-kit/Chip/index.jsx';
import { Button } from '../ui-kit/Button/index.jsx';
import { Checkbox } from '../ui-kit/Checkbox/index.jsx';
import { Banner } from '../ui-kit/Banner/index.jsx';

const opLabel = (f, l) => (l.op === 'some' ? 'has some' : l.op === 'none' ? 'has none' : f?.multi ? (l.op === 'nin' ? 'includes none of' : 'includes any of') : l.op === 'nin' ? 'is not' : 'is');
export const leafLabel = (vocab, l) => {
  const f = vocab.find((x) => x.id === l.field);
  return `${f?.label} ${opLabel(f, l)} ${(l.value || []).map((v) => f?.options.find((o) => o.id === v)?.label ?? v).join(', ')}`.trim();
};

/** Proposal, "no filter found" and error states of the AI filter box. Nothing is applied until Apply (B50-15). */
export function AiFilterPreview({ st, vocab, hasFilter, replace, onReplace, onApply, onEdit, onDiscard, onRetry }) {
  const { status, result } = st;
  if (status === 'error') return <Banner tone="danger" title="The AI filter is unavailable (ai.unavailable)." action={<Button size="sm" onClick={onRetry}>Retry</Button>}>Nothing was changed. Try again, or build the filter by hand.</Banner>;
  if (status === 'empty') return <div className="dq-ai__empty"><p style={{ margin: 0 }}>No filter found in that sentence. Name a status, priority, assignee or label.</p><Button size="sm" variant="ghost" onClick={onDiscard}>Discard</Button></div>;
  if (status !== 'proposed' && status !== 'unresolved') return null;
  return (
    <section aria-label="Proposed filter" style={{ display: 'grid', gap: 8 }}>
      <strong>Proposed filter (preview, not applied)</strong>
      <div role="list" aria-label="Proposed conditions" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {result.leaves.map((l, i) => <span role="listitem" key={i}><Chip tone="accent">{leafLabel(vocab, l)}</Chip></span>)}
        {result.unresolved.map((u) => <span role="listitem" key={u.text}><Chip icon="warning" title={u.reason}>Not found: {u.text}</Chip></span>)}
      </div>
      {status === 'unresolved' && <p style={{ margin: 0, fontSize: 12 }}>Grey chips could not be matched and will not be applied. {result.unresolved.map((u) => `${u.text}: ${u.reason}.`).join(' ')}</p>}
      <p style={{ margin: 0, fontSize: 12 }}><em>Generated explanation (mock):</em> {result.explanation}</p>
      {hasFilter && <Checkbox checked={replace} onChange={onReplace} label="Replace current filter" />}
      {hasFilter && !replace && <p style={{ margin: 0, fontSize: 12 }}>Apply adds these conditions to your current filter (AND).</p>}
      <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="primary" size="sm" disabled={!result.leaves.length} onClick={onApply}>Apply</Button>
        <Button size="sm" disabled={!result.leaves.length} onClick={onEdit}>Edit</Button>
        <Button size="sm" variant="ghost" onClick={onDiscard}>Discard</Button>
      </div>
    </section>
  );
}

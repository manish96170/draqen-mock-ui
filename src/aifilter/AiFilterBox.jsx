import { useEffect, useId, useReducer, useRef, useState } from 'react';
import { Input } from '../ui-kit/Input/index.jsx';
import { Chip } from '../ui-kit/Chip/index.jsx';
import { reduce, INITIAL, unavailableReason } from './state.js';
import { translate, clip, codePoints, MAX_CHARS, WARN_AT } from './translate.js';
import { AiFilterPreview } from './AiFilterPreview.jsx';

export const LATENCY_MS = 400;
const SAY = { loading: 'Working on a proposal. Press Escape to cancel.', proposed: 'Proposed filter ready. Nothing is applied yet.', unresolved: 'Proposed filter ready, some names were not found. Nothing is applied yet.', empty: 'No filter found.', error: 'The AI filter is unavailable.' };

/** "Filter with AI" box at the top of the filter popover (F31 section 10). The translation is a local mock (`translate.js`): nothing typed here leaves the browser. */
export function AiFilterBox({ vocab, ctx, filter, setFilter, close, host, offline }) {
  const id = useId();
  const [text, setText] = useState('');
  const [replace, setReplace] = useState(false);
  const [said, setSaid] = useState('');
  const [st, dispatch] = useReducer(reduce, INITIAL);
  const timer = useRef(0);
  const reason = unavailableReason({ offline, overBudget: host.aiOverBudget });
  const n = codePoints(text);
  const stop = () => { clearTimeout(timer.current); dispatch({ type: 'cancel' }); };
  const run = () => {
    if (!text.trim() || reason || st.status === 'loading') return;
    dispatch({ type: 'start' });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => (host.aiProviderDown ? dispatch({ type: 'fail', error: 'ai.unavailable' }) : dispatch({ type: 'done', result: translate(text, vocab, ctx) })), LATENCY_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { setSaid(SAY[st.status] || ''); }, [st.status]);
  useEffect(() => {
    if (st.status !== 'loading') return undefined;
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); stop(); setSaid('Cancelled.'); } };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [st.status]);
  const leaves = () => (st.result?.leaves || []).map((l, i) => ({ id: `ai-${Date.now()}-${i}`, ...l }));
  const commit = () => { const add = leaves(); setFilter((cur) => (replace ? add : [...cur, ...add])); dispatch({ type: 'discard' }); setText(''); return add.length; };
  const warn = n >= WARN_AT;
  return (
    <div role="group" aria-label="Filter with AI" style={{ display: 'grid', gap: 6, padding: 8, borderBottom: '1px solid var(--dq-border-subtle)' }}>
      <label htmlFor={id} style={{ display: 'flex', gap: 6, alignItems: 'center', fontWeight: 600 }}>Filter with AI <Chip tone="warning" title="A local rule set stands in for the AI service. Nothing is sent anywhere.">Mock</Chip></label>
      <Input id={id} value={text} disabled={!!reason} placeholder="Describe the issues you want" aria-describedby={`${id}-n ${id}-r`} autoComplete="off"
        onChange={(e) => setText(clip(e.target.value))}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); run(); } }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
        <span id={`${id}-r`}>{reason || 'Press Enter. Nothing is applied until you press Apply.'}</span>
        <span id={`${id}-n`} className="dq-tabular" style={{ color: warn ? 'var(--dq-warning-text)' : undefined, fontWeight: warn ? 700 : 400 }}>{warn ? 'Near the limit: ' : ''}{n}/{MAX_CHARS}</span>
      </div>
      <div role="status" aria-live="polite" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{said}</div>
      {st.status === 'loading' && <p style={{ margin: 0, fontSize: 12 }} aria-hidden="true">Working... Esc cancels.</p>}
      <AiFilterPreview st={st} vocab={vocab} hasFilter={filter.length > 0} replace={replace} onReplace={setReplace} onRetry={run} onDiscard={() => dispatch({ type: 'discard' })}
        onApply={() => { const k = commit(); setSaid(`Filter applied, ${k} conditions.`); close(); }}
        onEdit={() => { const k = commit(); setSaid(`${k} conditions loaded into the filter. Edit the chips or add more.`); }} />
    </div>
  );
}

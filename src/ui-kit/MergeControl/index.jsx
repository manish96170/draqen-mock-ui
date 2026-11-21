import { useState } from 'react';
import { Button } from '../Button/index.jsx';
import { Select } from '../Select/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { MergeDialog } from './MergeDialog.jsx';
import { QueueState } from './QueueState.jsx';
import './styles.css';

export const STRATEGIES = [{ id: 'squash', label: 'Squash and merge' }, { id: 'rebase', label: 'Rebase and merge' }, { id: 'merge', label: 'Create a merge commit' }];

/**
 * Merge button with strategy picker. Disabled (with the reason shown) unless `canMerge` (permission review.merge, provider rights, repo allows merging from Draqen) and no `blockers`.
 * `allowed` = provider methods; a preference outside it falls back to the first allowed one. `stackMessage` opens the dialog with a warning;
 * `queueOnly` turns the action into "Add to merge queue"; `queue` = `{state:'queued'|'removed', position?, reason?}`.
 * @param {{canMerge:boolean, blockers?:string[], strategy:string, onStrategy?:(s:string)=>void, onMerge:(s:string, opts?:any)=>void, label?:string, merged?:string, allowed?:string[], stackMessage?:string, queueOnly?:boolean, queue?:any, onQueue?:(on:boolean)=>void, commitTitle?:string}} props
 */
export function MergeControl({ canMerge, blockers = [], strategy, onStrategy, onMerge, label = 'Merge', merged, allowed, stackMessage, queueOnly, queue, onQueue, commitTitle = '' }) {
  const [dlg, setDlg] = useState(false);
  if (merged) return <Chip tone="success" icon="check">Merged ({merged})</Chip>;
  const methods = STRATEGIES.filter((s) => !allowed || allowed.includes(s.id));
  const pref = strategy === 'choose' ? 'choose' : methods.some((m) => m.id === strategy) ? strategy : methods[0]?.id;
  const why = !canMerge ? 'Requires the review.merge permission' : blockers[0];
  const go = () => (pref === 'choose' || stackMessage || queueOnly ? setDlg(true) : onMerge(pref));
  if (queue?.state === 'queued') return <QueueState queue={queue} canMerge={canMerge} onRemove={() => onQueue(false)} />;
  return (
    <div className="dq-merge">
      {queue?.state === 'removed' && <QueueState queue={queue} canMerge={canMerge && !why} onRequeue={() => onQueue(true)} />}
      <Select aria-label="Merge strategy" value={pref} options={[...methods, ...(methods.length > 1 ? [{ id: 'choose', label: 'Choose each time' }] : [])]} onChange={(v) => onStrategy?.(v)} />
      <Button variant="primary" icon="check" disabled={!!why} onClick={go}>{queueOnly ? 'Add to merge queue' : label}</Button>
      {why && <span className="dq-merge__why" role="note">{why}</span>}
      {strategy !== pref && pref !== 'choose' && <span className="dq-merge__why" role="note">Your preferred method is not allowed here; using {methods.find((m) => m.id === pref)?.label}.</span>}
      {dlg && <MergeDialog open onClose={() => setDlg(false)} methods={methods} initial={pref === 'choose' ? '' : pref} title={commitTitle} label={label} stackMessage={stackMessage} queue={queueOnly}
        onSubmit={(m, o) => { setDlg(false); if (queueOnly) onQueue?.(true); else onMerge(m, o); }} />}
    </div>
  );
}


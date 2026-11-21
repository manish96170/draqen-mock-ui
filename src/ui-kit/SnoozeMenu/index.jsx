import { useState } from 'react';
import { Menu } from '../Menu/index.jsx';
import { Dialog } from '../Dialog/index.jsx';
import { DatePicker } from '../DatePicker/index.jsx';
import { Button } from '../Button/index.jsx';
import { IconButton } from '../IconButton/index.jsx';

const H = 3600e3;
const at9 = (days, from) => { const d = new Date(from); d.setUTCDate(d.getUTCDate() + days); d.setUTCHours(9, 0, 0, 0); return d.toISOString(); };
/** Snooze choices (F29 RULE-17..19): periods, until a new comment, until a re-review is requested. `now` is injectable for tests. */
export const SNOOZE_OPTIONS = [
  { id: '1h', label: 'For 1 hour', make: (now) => ({ kind: 'time', until: new Date(now + H).toISOString() }) },
  { id: '4h', label: 'For 4 hours', make: (now) => ({ kind: 'time', until: new Date(now + 4 * H).toISOString() }) },
  { id: 'tomorrow', label: 'Until tomorrow 9:00', make: (now) => ({ kind: 'time', until: at9(1, now) }) },
  { id: 'week', label: 'Until next week', make: (now) => ({ kind: 'time', until: at9(7, now) }) },
  { id: 'comment', label: 'Until new comment', make: () => ({ kind: 'comment' }) },
  { id: 'rereview', label: 'Until re-review is requested', make: () => ({ kind: 'rereview' }) },
];
/** "Wakes ..." text for a snoozed row. */
export const wakeText = (s) => (!s ? '' : s.kind === 'comment' ? 'Wakes on the next comment' : s.kind === 'rereview' ? 'Wakes when a re-review is requested' : `Wakes ${new Date(s.until).toISOString().slice(0, 16).replace('T', ' ')} UTC`);

/**
 * Snooze menu for one pull request; "Pick a date…" opens a dialog (up to 90 days). `snooze` = current snooze or null.
 * @param {{title:string, snooze:any, onSnooze:(s:any)=>void, now?:number}} props
 */
export function SnoozeMenu({ title, snooze, onSnooze, now = Date.now() }) {
  const [custom, setCustom] = useState(false);
  const [date, setDate] = useState('');
  const items = [...SNOOZE_OPTIONS.map((o) => ({ id: o.id, label: o.label, onSelect: () => onSnooze(o.make(now)) })), { id: 'custom', label: 'Pick a date…', onSelect: () => setCustom(true) },
    ...(snooze ? [{ separator: true }, { id: 'un', label: 'Unsnooze', onSelect: () => onSnooze(null) }] : [])];
  const max = new Date(now + 90 * 24 * H).toISOString().slice(0, 10);
  return (
    <>
      <Menu label={`Snooze ${title}`} trigger={<IconButton size="sm" icon="clock" label={`Snooze ${title}`} />} items={items} />
      <Dialog open={custom} onClose={() => setCustom(false)} title="Snooze until a date" size="sm"
        footer={<Button variant="primary" disabled={!date || date > max} onClick={() => { onSnooze({ kind: 'time', until: `${date}T09:00:00.000Z` }); setCustom(false); }}>Snooze</Button>}>
        <DatePicker value={date} onChange={(d) => setDate(d || "")} placeholder="Pick a wake date" />
        <p>At most 90 days ahead ({max}). Notifications still arrive while snoozed.</p>
      </Dialog>
    </>
  );
}

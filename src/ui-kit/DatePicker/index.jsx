import { useState } from 'react';
import { Popover } from '../Popover/index.jsx';
import { Button } from '../Button/index.jsx';
import { IconButton } from '../IconButton/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function Month({ value, onPick }) {
  const [cur, setCur] = useState(() => { const d = value ? new Date(value) : new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const first = cur.getDay();
  const days = new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const shift = (n) => setCur(new Date(cur.getFullYear(), cur.getMonth() + n, 1));
  const onKey = (e) => { if (e.key === 'PageDown') shift(1); if (e.key === 'PageUp') shift(-1); };
  return (
    <div className="dq-cal" onKeyDown={onKey}>
      <div className="dq-cal__head">
        <IconButton icon="chevronLeft" label="Previous month" size="sm" onClick={() => shift(-1)} />
        <strong aria-live="polite">{cur.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</strong>
        <IconButton icon="chevronRight" label="Next month" size="sm" onClick={() => shift(1)} />
      </div>
      <div role="grid" className="dq-cal__grid">
        {cells.map((d, i) => d == null ? <span key={i} /> : (
          <button key={i} type="button" role="gridcell" aria-selected={iso(new Date(cur.getFullYear(), cur.getMonth(), d)) === value}
            className={cx('dq-cal__day', iso(new Date(cur.getFullYear(), cur.getMonth(), d)) === value && 'is-on')}
            onClick={() => onPick(iso(new Date(cur.getFullYear(), cur.getMonth(), d)))}>{d}</button>
        ))}
      </div>
    </div>
  );
}

/** Date picker popover; value is ISO yyyy-mm-dd. */
export function DatePicker({ value, onChange, trigger, placeholder, clearLabel }) {
  const L = useKitLabels();
  placeholder ??= L.set_date;
  clearLabel ??= L.clear;
  return (
    <Popover trigger={trigger || <Button>{value || placeholder}</Button>} label={placeholder}>
      {({ close }) => (
        <div style={{ padding: 8 }}>
          <Month value={value} onPick={(d) => { onChange(d); close(); }} />
          {value && <Button variant="ghost" size="sm" onClick={() => { onChange(null); close(); }}>{clearLabel}</Button>}
        </div>
      )}
    </Popover>
  );
}

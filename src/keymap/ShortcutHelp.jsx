import { Dialog } from '../ui-kit/Dialog/index.jsx';
import { Kbd } from '../ui-kit/Kbd/index.jsx';
import { SHORTCUTS, GROUPS, keysOf, reservedBy, binding } from './shortcuts.js';
import { useState } from 'react';
import { useT } from '../i18n/index.jsx';
import './help.css';

const NAMES = { mod: 'Mod', shift: 'Shift', alt: 'Alt', arrowup: 'Up', arrowdown: 'Down', backspace: 'Backspace', delete: 'Del', enter: 'Enter', contextmenu: 'Menu', escape: 'Esc', space: 'Space' };
export const pretty = (k) => k.split(' ').map((c) => c.split('+').map((p) => NAMES[p] || (p.length === 1 ? p.toUpperCase() : p.toUpperCase())).join('+')).join(' ');

export function ShortcutHelp({ open, onClose }) {
  const t = useT();
  const [q, setQ] = useState('');
  return (
    <Dialog open={open} onClose={onClose} title={t('help.title')} size="lg" closeLabel={t('common.close')}>
      <input className="dq-help__search" type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('help.search')} placeholder={t('help.search')} />
      {!binding.singleKeys && <p className="dq-help__note">{t('help.single_off')}</p>}
      <p className="dq-help__note">{t('help.conflict_note')}</p>
      <div className="dq-help">
        {GROUPS.map((g) => (
          <section key={g}>
            <h3>{t(`shortcut.group.${g}`)}</h3>
            <dl>
              {SHORTCUTS.filter((s) => s.group === g && keysOf(s) && `${s.label} ${s.keys}`.toLowerCase().includes(q.toLowerCase())).map((s) => (
                <div key={s.keys + s.action} className="dq-help__row"><dt>{t(`shortcut.${s.action}.${s.keys}`)}</dt><dd>{reservedBy(s.keys) && <span className="dq-help__warn" role="img" aria-label={t('help.reserved', { by: reservedBy(s.keys) })} title={t('help.reserved', { by: reservedBy(s.keys) })}>⚠</span>}<Kbd keys={pretty(keysOf(s))} /></dd></div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Dialog>
  );
}

import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Dialog } from '../ui-kit/Dialog/index.jsx';
import { Icon } from '../ui-kit/Icon/index.jsx';
import { Kbd } from '../ui-kit/Kbd/index.jsx';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useActive } from '../ui-kit/Menu/useRoving.js';
import { sel } from '../store/index.js';
import { useNavigate } from '../router/index.jsx';
import { useT } from '../i18n/index.jsx';
import { useCommandList } from './commands.jsx';
import { parseQuery, searchEntities } from './prefixSearch.js';
import './command.css';

const norm = (s) => s.toLowerCase();

export function CommandMenu({ open, onClose, favorites = [] }) {
  const t = useT();
  const nav = useNavigate();
  const { can, entitled } = useCapabilities();
  const commands = useCommandList();
  const [q, setQ] = useState('');
  const pill = commands.find((c) => c.pill)?.pill;
  const data = {
    issues: useSelector(sel.issues.selectAll), projects: useSelector(sel.projects.selectAll), members: useSelector(sel.members.selectAll), teams: useSelector(sel.teams.selectAll),
    labels: useSelector(sel.labels.selectAll), dashboards: useSelector(sel.dashboards.selectAll), favorites,
  };
  const results = useMemo(() => {
    const { prefix, text } = parseQuery(q);
    if (prefix && can('issue.view')) return searchEntities(prefix, text, data).map((r) => ({ ...r, group: prefix, run: () => nav(r.to) }));
    const allowed = commands.filter((c) => can(c.perm) && entitled(c.feature));
    const hit = text ? allowed.filter((c) => norm(`${c.label} ${c.keywords || ''} ${c.group}`).includes(norm(text))) : allowed.filter((c) => c.group !== 'Go to' && c.group !== t('cmd.group.go'));
    return [...hit.filter((c) => c.first), ...hit.filter((c) => !c.first)].slice(0, 40);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, commands, can, entitled, data.issues.length, t]);
  const run = (i) => { const r = results[i]; if (r) { onClose(); setQ(''); r.run(); } };
  const { active, setActive, onKeyDown } = useActive(results.length, run);
  return (
    <Dialog open={open} onClose={() => { onClose(); setQ(''); }} title={t('cmd.placeholder')} bare className="dq-dialog--command">
      <div onKeyDown={onKeyDown} className="dq-cmd">
        {pill && <div className="dq-cmd__pill" aria-label={`Acting on ${pill}`}>{pill}</div>}
        <div className="dq-cmd__input"><Icon name="search" />
          <input autoFocus role="combobox" aria-expanded="true" aria-controls="dq-cmd-list" aria-activedescendant={`dq-cmd-${active}`} aria-label={t('cmd.placeholder')}
            placeholder={t('cmd.placeholder')} value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }} /></div>
        <ul id="dq-cmd-list" role="listbox" className="dq-cmd__list">
          {results.map((r, i) => (
            <li key={`${r.group}-${r.id}`} id={`dq-cmd-${i}`} role="option" aria-selected={i === active} className={i === active ? 'is-active' : ''}
              onMouseMove={() => setActive(i)} onClick={() => run(i)}>
              <span className="dq-cmd__group">{r.group}</span><span className="dq-cmd__label">{r.label}</span>
              {r.hint && <span className="dq-cmd__hint">{r.hint}</span>}{r.shortcut && <Kbd keys={r.shortcut} />}
            </li>
          ))}
          {!results.length && <li className="dq-cmd__empty">{t('cmd.empty')}</li>}
        </ul>
      </div>
    </Dialog>
  );
}

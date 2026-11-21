import { memo } from 'react';
import { Icon } from '../Icon/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

const SRC = { email: 'send', form: 'list', slack: 'bolt', git: 'code', api: 'terminal', customer: 'users', manual: 'user' };

/**
 * Triage queue row: source icon (shape differs per source), requester, title, age, SLA clock. Store-free.
 * @param {{id:string, source:string, sourceLabel?:string, title:string, requester?:string, customer?:string, age?:string, sla?:{state:'ok'|'warning'|'breached', label:string}, active?:boolean, selected?:boolean, onOpen?:(id:string)=>void, hint?:any}} props
 */
export const TriageRow = memo(function TriageRow({ id, source, sourceLabel, title, requester, customer, age, sla, active, selected, onOpen, hint }) {
  return (
    <div className={cx('dq-trow', active && 'is-active', selected && 'is-selected')} onClick={() => onOpen?.(id)} data-tid={id}>
      <span className="dq-trow__src" title={sourceLabel || source}><Icon name={SRC[source] || 'inbox'} size={16} /><span className="dq-sr-only">{sourceLabel || source}</span></span>
      <span className="dq-trow__main"><span className="dq-trow__title">{title}</span><span className="dq-trow__sub">{requester}{customer && ` · ${customer}`}</span></span>
      {hint}
      {sla && <Chip tone={sla.state === 'breached' ? 'danger' : sla.state === 'warning' ? 'warning' : 'neutral'} icon="clock">{sla.label}</Chip>}
      <span className="dq-trow__age dq-tabular">{age}</span>
    </div>
  );
});

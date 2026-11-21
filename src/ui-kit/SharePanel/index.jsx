import { useState } from 'react';
import { Select } from '../Select/index.jsx';
import { Button } from '../Button/index.jsx';
import { Icon } from '../Icon/index.jsx';
import { IconButton } from '../IconButton/index.jsx';
import { Input } from '../Input/index.jsx';
import { Banner } from '../Banner/index.jsx';
import './styles.css';

const TYPES = [{ id: 'person', label: 'Person' }, { id: 'group', label: 'Group' }, { id: 'role', label: 'Role' }, { id: 'team', label: 'Team' }, { id: 'workspace', label: 'Whole workspace' }];
const RIGHTS = [{ id: 'view', label: 'Can view' }, { id: 'edit', label: 'Can edit' }];
const ICON = { person: 'user', group: 'users', role: 'lock', team: 'folder', workspace: 'building' };

/**
 * Share grants (people, groups, roles, teams, workspace; view|edit) plus a share link with expiry. Store-free: grants in, grants out.
 * @param {{grants:any[], targets:Record<string,{id:string,label:string}[]>, onChange:(g:any[])=>void, link?:{url?:string,expiresInDays:number,restrictCustomer?:string}|null, onLink?:(l:any)=>void, onRevoke?:()=>void, canLink?:boolean, lockedNote?:any, readOnly?:boolean}} props
 */
export function SharePanel({ grants, targets, onChange, link, onLink, onRevoke, canLink = true, lockedNote, readOnly }) {
  const [type, setType] = useState('person');
  const [target, setTarget] = useState('');
  const [right, setRight] = useState('view');
  const [days, setDays] = useState('7');
  const opts = type === 'workspace' ? [{ id: 'all', label: 'Everyone' }] : targets[type] || [];
  const tid = target && opts.some((o) => o.id === target) ? target : opts[0]?.id;
  const add = () => {
    if (!tid || grants.some((g) => g.type === type && g.targetId === tid)) return;
    onChange([...grants, { id: `${type}-${tid}`, type, targetId: tid, label: opts.find((o) => o.id === tid)?.label, right }]);
  };
  return (
    <div className="dq-share">
      {!readOnly && (
        <div className="dq-share__add" role="group" aria-label="Add access">
          <Select aria-label="Type" options={TYPES} value={type} onChange={(v) => { setType(v); setTarget(''); }} />
          <Select aria-label="Target" options={opts.length ? opts : [{ id: '', label: '—' }]} value={tid || ''} onChange={setTarget} />
          <Select aria-label="Right" options={RIGHTS} value={right} onChange={setRight} />
          <Button size="sm" variant="primary" onClick={add}>Add</Button>
        </div>
      )}
      <ul className="dq-share__list" aria-label="Access list">
        {grants.length === 0 && <li className="dq-share__none">Only you</li>}
        {grants.map((g) => (
          <li key={g.id}>
            <Icon name={ICON[g.type]} /><span className="dq-share__who">{g.label}<small>{g.type}</small></span>
            <Select aria-label={`Right for ${g.label}`} disabled={readOnly} options={RIGHTS} value={g.right} onChange={(r) => onChange(grants.map((x) => (x.id === g.id ? { ...x, right: r } : x)))} />
            {!readOnly && <IconButton icon="x" size="sm" label={`Remove ${g.label}`} onClick={() => onChange(grants.filter((x) => x.id !== g.id))} />}
          </li>
        ))}
      </ul>
      <section className="dq-share__link" aria-label="Share link">
        <h3>Share link</h3>
        {!canLink ? lockedNote : link ? (
          <div className="dq-share__row">
            <Input readOnly aria-label="Link" value={link.url} onFocus={(e) => e.target.select()} />
            <Button size="sm" onClick={onRevoke}>Revoke</Button>
            <Banner tone="info">Read-only, expires in {link.expiresInDays} days{link.restrictCustomer ? `, restricted to ${link.restrictCustomer}` : ''}. Shown once.</Banner>
          </div>
        ) : (
          <div className="dq-share__row">
            <Select aria-label="Expiry" options={[{ id: '1', label: '1 day' }, { id: '7', label: '7 days' }, { id: '30', label: '30 days' }]} value={days} onChange={setDays} />
            <Select aria-label="Customer restriction" options={[{ id: '', label: 'Any viewer' }, ...(targets.customer || []).map((c) => ({ id: c.label, label: `Only ${c.label}` }))]} value="" onChange={(c) => onLink?.({ expiresInDays: Number(days), restrictCustomer: c || undefined })} />
            <Button size="sm" icon="link" disabled={readOnly} onClick={() => onLink?.({ expiresInDays: Number(days) })}>Create link</Button>
          </div>
        )}
      </section>
    </div>
  );
}

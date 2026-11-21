import { Button } from '../Button/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { ProviderIcon } from '../ProviderIcon/index.jsx';
import { Avatar } from '../Avatar/index.jsx';
import './styles.css';

const STATUS = { active: ['Uses own token', 'success', 'check'], needs_reauth: ['Needs reconnect', 'warning', 'warning'], none: ['Not connected', 'neutral', 'minus'] };

/**
 * One provider account of one person: "uses your own provider token" status with Connect / Reconnect / Disconnect.
 * Code is read with this person's token only (F29 RULE-7); `canEdit` is true only for the signed-in person.
 * @param {{provider:string, providerName:string, person?:string, personId?:string, status:'active'|'needs_reauth'|'none', handle?:string, canEdit?:boolean, onConnect?:()=>void, onDisconnect?:()=>void}} props
 */
export function AccountStatusRow({ provider, providerName, person, personId, status, handle, canEdit, onConnect, onDisconnect }) {
  const [label, tone, icon] = STATUS[status] || STATUS.none;
  return (
    <div className="dq-acc">
      {person ? <><Avatar name={person} id={personId} size={20} /><span className="dq-acc__who">{person}</span></> : null}
      <ProviderIcon provider={provider} title />
      <span className="dq-acc__name">{providerName}{handle && status !== 'none' ? <> · <code>{handle}</code></> : null}</span>
      <Chip tone={tone} icon={icon}>{label}</Chip>
      <span className="dq-acc__act">
        {canEdit && status === 'none' && <Button size="sm" onClick={onConnect} aria-label={`Connect ${providerName}${person ? ` for ${person}` : ''}`}>Connect</Button>}
        {canEdit && status === 'needs_reauth' && <Button size="sm" onClick={onConnect} aria-label={`Reconnect ${providerName}`}>Reconnect</Button>}
        {canEdit && status !== 'none' && <Button size="sm" variant="ghost" onClick={onDisconnect} aria-label={`Disconnect ${providerName}${person ? ` for ${person}` : ''}`}>Disconnect</Button>}
        {!canEdit && <span className="dq-acc__note">Only {person || 'the owner'} can change this</span>}
      </span>
    </div>
  );
}

import { Avatar } from '../Avatar/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { Icon } from '../Icon/index.jsx';
import { cx } from '../_core/cx.js';
import { SafeHtml } from '../_core/SafeHtml.jsx';
import './styles.css';

const CHANNEL = { email: 'send', portal: 'user', chat: 'bolt', slack: 'bolt' };

/**
 * Support conversation. `kind`: customer (inbound), agent (public reply), internal (staff-only note, hatched + lock), system (centered event).
 * Customer-facing views pass `hideInternal` so internal notes never render and `hideVisible` to drop the staff-only "visible to customer" chip.
 * @param {{hideVisible?:boolean, messages:{id:string,kind:'customer'|'agent'|'internal'|'system',author?:{id:string,name:string},body:string,at:string,channel?:string}[], hideInternal?:boolean, labels?:Record<string,string>}} props
 */
export function ConversationThread({ messages, hideInternal, hideVisible, labels = {} }) {
  const shown = hideInternal ? messages.filter((m) => m.kind !== 'internal') : messages;
  return (
    <ol className="dq-conv" aria-label={labels.thread || 'Conversation'}>
      {shown.map((m) => m.kind === 'system' ? (
        <li key={m.id} className="dq-conv__sys"><Icon name="info" size={13} />{m.body}<time dateTime={m.at}>{new Date(m.at).toLocaleString()}</time></li>
      ) : (
        <li key={m.id} className={cx('dq-conv__msg', `dq-conv__msg--${m.kind}`)} data-kind={m.kind}>
          <Avatar id={m.author?.id} name={m.author?.name} size={28} />
          <div className="dq-conv__bubble">
            <div className="dq-conv__meta">
              <strong>{m.author?.name}</strong>
              {m.kind === 'internal' && <Chip tone="warning" icon="lock">{labels.internal || 'Internal note'}</Chip>}
              {m.kind === 'agent' && !hideVisible && <Chip tone="accent" icon="eye">{labels.visible || 'Visible to customer'}</Chip>}
              {m.channel && <Icon name={CHANNEL[m.channel] || 'dot'} size={12} title={m.channel} />}
              <time dateTime={m.at}>{new Date(m.at).toLocaleString()}</time>
            </div>
            <SafeHtml className="dq-conv__body" html={m.body} />
          </div>
        </li>
      ))}
      {!shown.length && <li className="dq-conv__sys">{labels.empty || 'No messages yet.'}</li>}
    </ol>
  );
}

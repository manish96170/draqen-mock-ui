import { Link } from '../router/index.jsx';
import { Icon } from '../ui-kit/Icon/index.jsx';
import { IconButton } from '../ui-kit/IconButton/index.jsx';
import { cx } from '../ui-kit/_core/cx.js';
import { useT } from '../i18n/index.jsx';
import { LazyActionMenu } from './LazyActionMenu.jsx';
import { IconButton as MoreButton } from '../ui-kit/IconButton/index.jsx';
import { EntitlementLock } from '../ui-kit/EntitlementLock/index.jsx';

const NOUN = { inbox: 'unread', drafts: 'drafts' };
/** One nav row; in edit mode shows reorder / hide / pin controls (keyboard accessible). */
export function SidebarItem({ item, label, active, editing, rail, depth = 0, onHide, onPin, locked: planLocked, badge, badgeKind = 'count', menu }) {
  const t = useT();
  const body = (
    <>
      {item.color ? <span className="dq-sb__dot" style={{ background: item.color }} aria-hidden="true" /> : <Icon name={item.icon} />}
      {!rail && <span className="dq-sb__label">{label}</span>}
      {!rail && planLocked && <Icon name="lock" size={12} />}
      {badge > 0 && badgeKind === 'dot' && <span className="dq-sb__unread" role="img" aria-label={`${badge} unread`} />}
      {badge > 0 && badgeKind !== 'dot' && badgeKind !== 'none' && <span className="dq-sb__badge dq-tabular" title={`${badge} ${NOUN[item.id] || 'to review'}`}>{badge > 99 ? '99+' : badge}<span className="dq-vh"> {NOUN[item.id] || 'to review'}</span></span>}
      {!rail && item.pinned && !editing && <Icon name="pin" size={12} />}
    </>
  );
  const row = (more) => (
    <div className={cx('dq-sb__row', item.hidden && 'is-hidden')} style={{ paddingInlineStart: depth * 12 }}>
      {item.external
        ? <a href={item.href} target="_blank" rel="noopener" className="dq-sb__item" title={rail ? label : undefined} onClick={(e) => editing && e.preventDefault()}>{body}<span className="dq-vh"> (opens in a new tab)</span></a>
        : <Link to={item.to} className={cx('dq-sb__item', active && 'is-active')} aria-current={active ? 'page' : undefined} title={rail ? label : undefined}
          onClick={(e) => editing && e.preventDefault()}>{body}</Link>}
      {menu && item.id === 'inbox' && !editing && !rail && <span className="dq-sb__more"><MoreButton size="sm" icon="more" label={`${label} menu`} aria-haspopup="menu" onClick={(e) => more(e.currentTarget)} /></span>}
      {editing && !rail && (
        <span className="dq-sb__edit">
          <IconButton size="sm" icon="pin" label={t(item.pinned ? 'shell.sidebar.unpin' : 'shell.sidebar.pin', { label })} active={item.pinned} onClick={() => onPin(item.id)} />
          {!item.locked && <IconButton size="sm" icon={item.hidden ? 'eyeOff' : 'eye'} label={t(item.hidden ? 'shell.sidebar.show' : 'shell.sidebar.hide', { label })} onClick={() => onHide(item.id)} />}
        </span>
      )}
    </div>
  );
  return menu && !editing ? <LazyActionMenu items={menu} label={`${label} menu`}>{({ openFrom }) => row(openFrom)}</LazyActionMenu> : row();
}
export { EntitlementLock };

import { Icon } from '../Icon/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Phone navigation: fixed bottom tab bar. Hidden by CSS above the phone breakpoint (container query on the shell).
 * @param {{items:{id:string,label:string,icon:string,href?:string,active?:boolean,badge?:number,onClick?:()=>void}[], label?:string}} props
 */
export function BottomTabBar({ items, label }) {
  const L = useKitLabels();
  label ??= L.primary;
  return (
    <nav className="dq-tabbar" aria-label={label}>
      {items.map((i) => (
        <a key={i.id} href={i.href || '#'} className={cx('dq-tabbar__item', i.active && 'is-active')} aria-current={i.active ? 'page' : undefined}
          onClick={(e) => { if (i.onClick) { e.preventDefault(); i.onClick(); } }}>
          <Icon name={i.icon} size={20} /><span>{i.label}</span>
          {i.badge > 0 && <b className="dq-tabbar__badge">{i.badge}</b>}
        </a>
      ))}
    </nav>
  );
}

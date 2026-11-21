import { useId } from 'react';
import { Icon } from '../Icon/index.jsx';
import { Skeleton } from '../Skeleton/index.jsx';
import { Banner } from '../Banner/index.jsx';
import './styles.css';

/**
 * Widget frame: title, actions, body and the hidden-count annotation ("N restricted issues you cannot see").
 * `hiddenLabel` is the already-translated string; shown only when hiddenCount > 0 (never for guest principals: pass 0).
 * @param {{title:string, type?:string, actions?:any, loading?:boolean, error?:string, hiddenCount?:number, hiddenLabel?:string, children?:any, footer?:any, onOpen?:()=>void}} props
 */
export function DashboardWidget({ title, type, actions, loading, error, hiddenCount = 0, hiddenLabel, children, footer }) {
  const id = useId();
  return (
    <section className="dq-widget" aria-labelledby={id} data-widget-type={type}>
      <header className="dq-widget__head"><h3 id={id}>{title}</h3><div className="dq-widget__actions">{actions}</div></header>
      <div className="dq-widget__body">{loading ? <Skeleton height={80} /> : error ? <Banner tone="danger" title={error} /> : children}</div>
      {(hiddenCount > 0 || footer) && (
        <footer className="dq-widget__foot">
          {footer}
          {hiddenCount > 0 && <span className="dq-widget__hidden" data-testid="hidden-count"><Icon name="eyeOff" size={12} />{hiddenLabel}</span>}
        </footer>
      )}
    </section>
  );
}

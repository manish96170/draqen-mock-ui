import './styles.css';
import { useKitLabels } from '../../ui-kit/_core/labels.jsx';

/**
 * Two-column detail template. `sidebar` collapses via `sidebarOpen`.
 * @param {{crumbs?:any, title:any, meta?:any, actions?:any, tabs?:any, children:any, sidebar?:any, sidebarOpen?:boolean}} props
 */
export function DetailPage({ crumbs, title, meta, actions, tabs, children, sidebar, sidebarOpen = true }) {
  const L = useKitLabels();
  return (
    <div className="dq-dp">
      <div className="dq-dp__main">
        <header className="dq-dp__head">
          {crumbs}
          <div className="dq-dp__titlerow"><h1 className="dq-dp__title">{title}</h1><div className="dq-dp__actions">{actions}</div></div>
          {meta && <div className="dq-dp__meta">{meta}</div>}
        </header>
        {tabs}
        <div className="dq-dp__content">{children}</div>
      </div>
      {sidebar && sidebarOpen && <aside className="dq-dp__side" aria-label={L.properties}>{sidebar}</aside>}
    </div>
  );
}

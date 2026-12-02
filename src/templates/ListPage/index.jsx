import './styles.css';

/**
 * List page template: header, toolbar (filters/display), banner, body, optional peek panel.
 * Compose only kit components into the slots.
 * @param {{title:any, subtitle?:any, actions?:any, tabs?:any, toolbar?:any, banner?:any, children:any, peek?:any, footer?:any}} props
 */
export function ListPage({ title, subtitle, actions, tabs, toolbar, banner, children, peek, footer }) {
  return (
    <div className="dq-lp">
      <header className="dq-lp__head">
        <div className="dq-lp__titles"><h1 className="dq-lp__title">{title}</h1>{subtitle && <span className="dq-lp__sub">{subtitle}</span>}</div>
        <div className="dq-lp__actions">{actions}</div>
      </header>
      {tabs && <div className="dq-lp__tabs">{tabs}</div>}
      {toolbar && <div className="dq-lp__toolbar">{toolbar}</div>}
      {banner}
      <div className="dq-lp__row">
        <div className="dq-lp__body">{children}</div>
        {peek}
      </div>
      {footer}
    </div>
  );
}

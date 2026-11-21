import './styles.css';

/**
 * Hero of the review hub: eyebrow, title, summary, actions, an aside (progress ring) and a stat strip (children).
 * @param {{eyebrow?:string,title:string,summary?:string,actions?:any,aside?:any,children?:any}} props
 */
export function HubHero({ eyebrow, title, summary, actions, aside, children }) {
  return (
    <header className="dq-hubhero">
      <div className="dq-hubhero__top">
        <div className="dq-hubhero__text">
          {eyebrow && <p className="dq-hubhero__eyebrow">{eyebrow}</p>}
          <h1 className="dq-hubhero__title">{title}</h1>
          {summary && <p className="dq-hubhero__summary">{summary}</p>}
          {actions && <div className="dq-hubhero__actions">{actions}</div>}
        </div>
        {aside && <div className="dq-hubhero__aside">{aside}</div>}
      </div>
      {children && <div className="dq-hubhero__stats">{children}</div>}
    </header>
  );
}

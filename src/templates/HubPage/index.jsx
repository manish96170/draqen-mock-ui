import './styles.css';

/**
 * Review hub layout: hero, sticky review-order stepper strip, then sections. Kit-only composition; no data access.
 * @param {{hero:any, stepper?:any, children:any, footer?:any, label?:string}} props
 */
export function HubPage({ hero, stepper, children, footer, label = 'Review hub' }) {
  return (
    <div className="dq-hubpage" role="region" aria-label={label}>
      {hero}
      {stepper && <nav className="dq-hubpage__steps" aria-label="Review order">{stepper}</nav>}
      <div className="dq-hubpage__body">{children}</div>
      {footer}
    </div>
  );
}

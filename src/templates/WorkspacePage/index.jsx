import './styles.css';

/**
 * Three-pane workspace: queue (left), conversation (centre), context (right). Panes scroll independently; the banner spans the centre.
 * @param {{queue:any, header?:any, banner?:any, main:any, footer?:any, side?:any, labels?:{queue?:string,main?:string,side?:string}}} props
 */
export function WorkspacePage({ queue, header, banner, main, footer, side, labels = {} }) {
  return (
    <div className="dq-wsp">
      <nav className="dq-wsp__queue" aria-label={labels.queue || 'Queue'}>{queue}</nav>
      <section className="dq-wsp__main" aria-label={labels.main || 'Conversation'}>
        {header && <header className="dq-wsp__head">{header}</header>}
        {banner}
        <div className="dq-wsp__scroll" tabIndex={0} role="region" aria-label="Conversation">{main}</div>
        {footer && <div className="dq-wsp__foot">{footer}</div>}
      </section>
      {side && <aside className="dq-wsp__side" aria-label={labels.side || 'Customer context'}>{side}</aside>}
    </div>
  );
}

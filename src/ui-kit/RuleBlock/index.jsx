import './styles.css';

const KIND = { when: 'WHEN', if: 'IF', then: 'THEN', else: 'ELSE', delay: 'DELAY' };
/**
 * One block of the rule editor (When / If / Then / Else / Delay).
 * @param {{kind:'when'|'if'|'then'|'else'|'delay', title?:any, actions?:any, optional?:boolean, children:any}} props
 */
export function RuleBlock({ kind, title, actions, children }) {
  return (
    <section className={`dq-rb dq-rb--${kind}`} aria-label={KIND[kind]}>
      <header className="dq-rb__head">
        <span className="dq-rb__kw">{KIND[kind]}</span>
        <span className="dq-rb__title">{title}</span>
        {actions}
      </header>
      <div className="dq-rb__body">{children}</div>
    </section>
  );
}

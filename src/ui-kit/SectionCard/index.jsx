import { useId } from 'react';
import './styles.css';

export function SectionCard({ title, description, actions, children, footer }) {
  const id = useId();
  return (
    <section className="dq-card" aria-labelledby={id}>
      <header className="dq-card__head">
        <div><h3 id={id} className="dq-card__title">{title}</h3>{description && <p className="dq-card__desc">{description}</p>}</div>
        {actions}
      </header>
      <div className="dq-card__body">{children}</div>
      {footer && <footer className="dq-card__foot">{footer}</footer>}
    </section>
  );
}

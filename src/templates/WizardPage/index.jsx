import { Button } from '../../ui-kit/Button/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import './styles.css';
import { useKitLabels } from '../../ui-kit/_core/labels.jsx';

/**
 * Linear wizard: step rail + body + back/next/finish.
 * @param {{title:string, steps:{id:string,title:string}[], current:number, onBack:()=>void, onNext:()=>void, onFinish:()=>void, canNext?:boolean, busy?:boolean, children:any}} props
 */
export function WizardPage({ title, steps, current, onBack, onNext, onFinish, canNext = true, busy, children }) {
  const L = useKitLabels();
  const last = current === steps.length - 1;
  return (
    <div className="dq-wp">
      <header><h1 className="dq-wp__title">{title}</h1><ProgressBar value={Math.round(((current + 1) / steps.length) * 100)} label={`Step ${current + 1} of ${steps.length}`} /></header>
      <div className="dq-wp__row">
        <ol className="dq-wp__steps" aria-label={L.steps}>
          {steps.map((s, i) => <li key={s.id} aria-current={i === current ? 'step' : undefined} className={i < current ? 'is-done' : ''}><span>{i + 1}</span>{s.title}</li>)}
        </ol>
        <section className="dq-wp__body" aria-live="polite">{children}</section>
      </div>
      <footer className="dq-wp__foot">
        <Button onClick={onBack} disabled={current === 0 || busy}>{L.back}</Button>
        {last ? <Button variant="primary" onClick={onFinish} loading={busy}>{L.finish}</Button> : <Button variant="primary" onClick={onNext} disabled={!canNext}>{L.next}</Button>}
      </footer>
    </div>
  );
}

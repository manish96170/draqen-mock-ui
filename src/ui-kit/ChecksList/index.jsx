import { Icon } from '../Icon/index.jsx';
import { Chip } from '../Chip/index.jsx';
import './styles.css';

const ICON = { passed: 'check', failed: 'x', running: 'cycle', skipped: 'minus' };
const TONE = { passed: 'success', failed: 'danger', running: 'warning', skipped: 'neutral' };

/** CI checks: `compact` renders one summary chip; otherwise the list with state icons (shape + text, never colour alone). */
export function ChecksList({ checks = [], compact, label = 'Checks' }) {
  if (compact) {
    if (!checks.length) return <Chip icon="minus">No checks</Chip>;
    const bad = checks.filter((c) => c.state === 'failed').length, run = checks.filter((c) => c.state === 'running').length;
    const state = bad ? 'failed' : run ? 'running' : 'passed';
    const ok = checks.filter((c) => c.state === 'passed').length;
    return <Chip tone={TONE[state]} icon={ICON[state]} title={checks.map((c) => `${c.name}: ${c.state}`).join(', ')}>{bad ? `${bad} failing` : run ? `${run} running` : `${ok}/${checks.length} passed`}</Chip>;
  }
  return (
    <ul className="dq-checks" aria-label={label}>
      {checks.map((c) => <li key={c.id} className={`dq-checks__i dq-checks__i--${c.state}`}><Icon name={ICON[c.state]} size={14} /><span className="dq-checks__n">{c.name}</span><span className="dq-checks__s">{c.state}</span></li>)}
      {!checks.length && <li className="dq-checks__s">No checks configured</li>}
    </ul>
  );
}

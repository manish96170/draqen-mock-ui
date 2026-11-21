import { Button } from '../Button/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/** Monospace block for payloads, headers and URLs, with optional copy action. */
export function CodeBlock({ code, label, onCopy, copyLabel }) {
  const L = useKitLabels();
  copyLabel ??= L.copy;
  return (
    <div className="dq-code">
      {(label || onCopy) && (
        <div className="dq-code__bar"><span>{label}</span>{onCopy && <Button size="sm" variant="ghost" onClick={() => onCopy(code)}>{copyLabel}</Button>}</div>
      )}
      <pre className="dq-code__pre" tabIndex={0} aria-label={label}><code>{code}</code></pre>
    </div>
  );
}

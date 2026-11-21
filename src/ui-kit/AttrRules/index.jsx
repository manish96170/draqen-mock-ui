import { useMemo } from 'react';
import { Textarea } from '../Textarea/index.jsx';
import { Banner } from '../Banner/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { CATEGORY_DEFS, categorize, parseAttrs } from './attrs.js';
import './styles.css';

export { CATEGORY_DEFS, categorize, parseAttrs, globRe } from './attrs.js';
export { DEFAULT_RULES } from './defaults.js';
const SAMPLE = ['src/ledger/reconcile.ts', 'src/ledger/reconcile.test.ts', 'src/gen/api.ts', 'README.md', 'AGENTS.md', 'src/i18n/locales/fr.json', 'public/images/logo.svg', 'package-lock.json'];

/**
 * Editor for a repository's `.gitattributes` review rules with a live preview of how sample paths are categorised.
 * Attributes: review-implementation, review-test, review-documentation, review-generated, review-agent-guidance, review-localization, review-assets, linguist-generated, linguist-documentation.
 * @param {{value:string, onChange:(text:string)=>void, samples?:string[], label?:string, readOnly?:boolean}} props
 */
export function AttrRules({ value, onChange, samples = SAMPLE, label = 'Review category rules', readOnly }) {
  const parsed = useMemo(() => parseAttrs(value), [value]);
  const def = (id) => CATEGORY_DEFS.find((c) => c.id === id);
  return (
    <div className="dq-attr">
      <Textarea className="dq-attr__ta" rows={9} aria-label={label} spellCheck={false} value={value} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} />
      {parsed.errors.length > 0 && <Banner tone="warning" title="Some lines were skipped">{parsed.errors.map((e) => `line ${e.line}: ${e.message}`).join('; ')}</Banner>}
      <p className="dq-attr__hint">{parsed.rules.length} rules{parsed.ignored ? `, ${parsed.ignored} unknown attributes ignored` : ''}. Later lines override earlier ones. Precedence: generated, agent guidance, test, documentation, localization, assets, implementation.</p>
      <ul className="dq-attr__list" aria-label="How sample paths are categorised">
        {samples.map((p) => { const c = def(categorize(p, parsed)); return <li key={p}><code>{p}</code><Chip icon={c.icon}>{c.label}</Chip></li>; })}
      </ul>
    </div>
  );
}

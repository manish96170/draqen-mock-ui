import { useState } from 'react';
import { Dialog } from '../Dialog/index.jsx';
import { Input } from '../Input/index.jsx';
import { Button } from '../Button/index.jsx';
import { Banner } from '../Banner/index.jsx';
import { CodeBlock } from '../CodeBlock/index.jsx';
import { parseProviderUrl, ROUTE_PATTERN } from './parse.js';
import './styles.css';
import { isCommitEnter } from '../_core/ime.js';

export { parseProviderUrl, ROUTE_PATTERN } from './parse.js';

/**
 * "Open a PR by URL": swap the provider host for the Draqen host. Shows the parsed route and the `/r/{provider}/{owner}/{repo}/pull/{n}` pattern.
 * `resolve(parsed)` returns the review id (opens it) or null (neutral not-found with provider link). `examples` are clickable sample URLs.
 * @param {{open:boolean, onClose:()=>void, resolve:(p:any)=>string|null, onOpen:(id:string)=>void, host?:string, examples?:string[]}} props
 */
export function OpenByUrlDialog({ open, onClose, resolve, onOpen, host = 'draqen.example', examples = [] }) {
  const [text, setText] = useState('');
  const [missing, setMissing] = useState(null);
  const parsed = text.trim() ? parseProviderUrl(text) : null;
  const go = () => { const id = parsed?.ok ? resolve(parsed) : null; if (id) { onClose(); onOpen(id); } else setMissing(parsed); };
  return (
    <Dialog open={open} onClose={onClose} title="Open a PR by URL" size="md" description={`Replace the provider host with ${host} in any pull request link, or paste it here.`}
      footer={<Button variant="primary" disabled={!parsed?.ok} onClick={go}>Open</Button>}>
      <div className="dq-obu">
        <Input aria-label="Provider URL" placeholder="https://github.com/acme/mobile/pull/1249" value={text} onChange={(e) => { setText(e.target.value); setMissing(null); }} onKeyDown={(e) => isCommitEnter(e) && parsed?.ok && go()} />
        {parsed && !parsed.ok && <p className="dq-obu__err" role="alert">{parsed.reason}</p>}
        {parsed?.ok && <CodeBlock label="Draqen link" code={`https://${host}${parsed.route}`} />}
        <p className="dq-obu__hint">Pattern: <code>{ROUTE_PATTERN}</code>. GitHub, GitLab (including subgroups) and Bitbucket URLs are understood; nothing is fetched from the provider.</p>
        {examples.length > 0 && <div className="dq-obu__ex">{examples.map((e) => <button key={e} type="button" className="dq-obu__chip" onClick={() => { setText(e); setMissing(null); }}>{e}</button>)}</div>}
        {missing?.ok && <Banner tone="warning" title="We couldn't find this pull request in your workspace">Open it on {missing.provider} instead, or go back to Reviews.</Banner>}
      </div>
    </Dialog>
  );
}

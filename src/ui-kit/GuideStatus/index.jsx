import { Banner } from '../Banner/index.jsx';
import { Button } from '../Button/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { EmptyState } from '../EmptyState/index.jsx';
import { ProgressBar } from '../ProgressBar/index.jsx';

const MESSAGE = {
  failed_quota: ['AI allowance used up', 'The workspace used its AI tokens for this month. Guides resume next month or after an admin raises the allowance.'],
  failed_large: ['This pull request is too large for a guide', 'Guides cover up to about 3,000 changed lines. Review the Files tab instead.'],
  consent: ['Ask an admin to allow AI on this repository', 'Code excerpts are only sent to the AI provider after an admin gives consent for the repository (Admin > Repositories and code access).'],
};

/**
 * Guide tab header: status, generated-at, model, head sha, Regenerate (one per head per 10 minutes) and the empty / queued / running / failed / consent states.
 * `status`: none | queued | running | ready | stale | failed_quota | failed_large | consent. Renders `children` (the guide) only for ready and stale.
 * @param {{status:string, model?:string, at?:string, sha?:string, onGenerate?:()=>void, canGenerate?:boolean, cooldown?:boolean, children?:any}} props
 */
export function GuideStatus({ status, model, at, sha, onGenerate, canGenerate = true, cooldown, children }) {
  if (MESSAGE[status]) return <EmptyState icon="sparkle" title={MESSAGE[status][0]} description={MESSAGE[status][1]} />;
  if (status === 'none') return <EmptyState icon="sparkle" title="No guide yet" description="Generate a guide to see why each part of this change happened." action={<Button variant="primary" disabled={!canGenerate} onClick={onGenerate}>Generate guide</Button>} />;
  if (status === 'queued' || status === 'running') return <div role="status" aria-live="polite"><p>{status === 'queued' ? 'Queued…' : 'Reading the diff and the linked issue…'}</p><ProgressBar label="Generating the guide" /></div>;
  return (
    <>
      <div className="dq-gst" style={{ display: 'flex', gap: 'var(--dq-space-4)', flexWrap: 'wrap', alignItems: 'center' }}>
        <Chip icon="sparkle">Generated {at?.slice(0, 10)}</Chip><Chip>{model}</Chip><Chip icon="code">head {sha}</Chip>
        <Button size="sm" disabled={!canGenerate || cooldown} onClick={onGenerate}>Regenerate</Button>
        {cooldown && <small>Regenerate is limited to once per head every 10 minutes.</small>}
      </div>
      {status === 'stale' && <Banner tone="warning" title="New commits arrived">This guide was written for an older head. Regenerate to include the newest changes.</Banner>}
      {children}
    </>
  );
}

import { cx } from '../_core/cx.js';
import { Avatar } from '../Avatar/index.jsx';
import { Chip } from '../Chip/index.jsx';
import { Icon } from '../Icon/index.jsx';
import { ProviderIcon } from '../ProviderIcon/index.jsx';
import { ChecksList } from '../ChecksList/index.jsx';
import { SizeChip } from '../SizeChip/index.jsx';
import { RiskScore } from '../RiskScore/index.jsx';
import { PreviewLinks } from '../PreviewLinks/index.jsx';
import { AgentBadge } from '../AgentBadge/index.jsx';
import './styles.css';

const STATE = { open: ['Open', 'accent', 'code'], draft: ['Draft', 'neutral', 'pin'], merged: ['Merged', 'success', 'check'], closed: ['Closed', 'danger', 'x'] };
const REVIEW = { approved: ['Approved', 'success', 'check'], changes: ['Changes requested', 'danger', 'x'], pending: ['Review pending', 'neutral', 'clock'], commented: ['Commented', 'neutral', 'send'] };

/** Reviewer avatars with a state glyph (shape, not only colour). */
export function Reviewers({ reviewers = [], people }) {
  return <span className="dq-prc__rev" role="list" aria-label="Reviewers">{reviewers.map((r) => <span key={r.id} role="listitem" className={`dq-prc__r dq-prc__r--${r.state}`} title={`${people[r.id] || r.id}: ${REVIEW[r.state]?.[0] || r.state}`}><Avatar name={people[r.id]} id={r.id} size={20} /><Icon name={REVIEW[r.state]?.[2] || 'dot'} size={10} /><span className="dq-vh">{people[r.id]}: {REVIEW[r.state]?.[0]}</span></span>)}</span>;
}

/**
 * Pull / merge request card. `variant="row"` for lists, `card` for the issue panel. Store-free: `people` maps member id to name, `terms` is {short, prefix}.
 * `fields` = extra list fields ({repo, failed, preview}); `viaTeam` = team name when the request came through a team; `wake` = snooze wake text.
 * @param {{pr:any, people:Record<string,string>, terms:{short:string,prefix:string}, href:string, issueLabel?:string, variant?:'row'|'card', actions?:any, current?:boolean, fields?:{repo?:boolean,failed?:boolean,preview?:boolean}, viaTeam?:string, wake?:string}} props
 */
export function PullRequestCard({ pr, people, terms, href, issueLabel, variant = 'row', actions, current, fields = {}, viaTeam, wake }) {
  const [sl, tone, icon] = STATE[pr.state] || STATE.open;
  const [rl, rt, ri] = REVIEW[pr.review] || REVIEW.pending;
  const author = people[pr.authorId] || 'Unknown';
  return (
    <article className={cx('dq-prc', `dq-prc--${variant}`, current && 'is-current')} aria-label={`${terms.short} ${terms.prefix}${pr.number} ${pr.title}`}>
      <div className="dq-prc__main">
        <ProviderIcon provider={pr.provider} />
        <a className="dq-prc__title" href={href}>{pr.title}</a>
        <span className="dq-prc__num">{pr.repo} {terms.prefix}{pr.number}</span>
        {issueLabel && <Chip icon="link">{issueLabel}</Chip>}
      </div>
      <div className="dq-prc__meta">
        <Chip tone={tone} icon={icon}>{sl}</Chip>
        {pr.state !== 'merged' && pr.state !== 'closed' && pr.state !== 'draft' && <Chip tone={rt} icon={ri}>{rl}</Chip>}
        <span className="dq-prc__author"><Avatar name={author} id={pr.authorId} size={18} />{pr.agent ? <AgentBadge agent={pr.agent.name} model={pr.agent.model} person={people[pr.agent.onBehalfOf] || author} /> : author}</span>
        <Reviewers reviewers={pr.reviewers} people={people} />
        <ChecksList compact checks={pr.checks} />
        <SizeChip size={pr.size} compact={variant === 'row'} />
        <RiskScore compact score={pr.risk.score} level={pr.risk.level} />
        {pr.stack && <Chip icon="board">Stack {pr.stack.index}/{pr.stack.total}</Chip>}
        {pr.labels?.slice(0, 2).map((l) => <Chip key={l} icon="tag">{l}</Chip>)}{pr.labels?.length > 2 && <Chip title={pr.labels.slice(2).join(', ')}>+{pr.labels.length - 2}</Chip>}
        {viaTeam && <Chip icon="users" title="Requested through a team">via {viaTeam}</Chip>}
        {pr.queue?.state === 'queued' && <Chip tone="accent" icon="clock">Merge queue #{pr.queue.position}</Chip>}
        {pr.queue?.state === 'removed' && <Chip tone="danger" icon="warning">Removed from merge queue</Chip>}
        {(fields.preview || variant === 'card') && <PreviewLinks links={pr.previews} max={variant === 'card' ? 10 : 2} compact={variant === 'row'} />}
        {fields.failed && pr.checks.some((c) => c.state === 'failed') && <span className="dq-prc__failed">Failed: {pr.checks.filter((c) => c.state === 'failed').slice(0, 3).map((c) => c.name).join(', ')}</span>}
        {pr.snooze && <Chip icon="clock" title={wake}>{wake || 'Snoozed'}</Chip>}
        {actions}
      </div>
    </article>
  );
}

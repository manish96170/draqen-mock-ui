import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { AgentBadge } from '../../ui-kit/AgentBadge/index.jsx';
import { ProviderIcon } from '../../ui-kit/ProviderIcon/index.jsx';

const STATE = { open: ['Open', 'accent'], draft: ['Draft', 'neutral'], merged: ['Merged', 'success'], closed: ['Closed', 'danger'] };

export function PrMeta({ pr, rv, terms }) {
  const [label, tone] = STATE[pr.state];
  const author = rv.people[pr.authorId];
  return (
    <>
      <Chip tone={tone}>{label}</Chip>
      <span><ProviderIcon provider={pr.provider} title /> {terms.pr} {terms.prefix}{pr.number}</span>
      <span><Avatar name={author} id={pr.authorId} size={18} /> {author} {pr.agent && <AgentBadge agent={pr.agent.name} model={pr.agent.model} person={rv.people[pr.agent.onBehalfOf]} />}</span>
      <span>{pr.head} → {pr.base}</span>
      {pr.queue?.state === 'queued' && <Chip tone="accent" icon="clock">In merge queue #{pr.queue.position}</Chip>}
      {pr.queue?.state === 'removed' && <Chip tone="danger" icon="warning">Removed from merge queue</Chip>}
    </>
  );
}

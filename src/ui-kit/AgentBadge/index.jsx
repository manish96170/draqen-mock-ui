import { Chip } from '../Chip/index.jsx';

/** Known agents (F29 RULE-42); any other value renders as a generic agent. */
export const AGENTS = { claude: 'Claude', codex: 'Codex', linear: 'Linear agent', pi: 'Pi', opencode: 'opencode', draqen: 'Draqen agent' };

/**
 * "On behalf of" badge: an agent acted through a person's provider account. Shows the agent (and model in the tooltip) and the person.
 * @param {{agent:string, model?:string|null, person?:string, compact?:boolean}} props
 */
export function AgentBadge({ agent, model, person, compact }) {
  const name = AGENTS[agent] || agent;
  const text = compact ? name : `${name} on behalf of ${person || 'the author'}`;
  return <Chip tone="accent" icon="sparkle" title={`${name}${model ? ` (${model})` : ''} acted on behalf of ${person || 'the author'}`}>{text}</Chip>;
}

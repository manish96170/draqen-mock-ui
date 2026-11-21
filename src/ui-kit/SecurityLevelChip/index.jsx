import { Chip } from '../Chip/index.jsx';

/** Lock chip showing an issue's security level (only rendered for people who can see the level). `dot` = level colour. */
export function SecurityLevelChip({ name, color, label }) {
  return <Chip icon="lock" dot={color} tone="warning" aria-label={label || `Security level: ${name}`}>{name}</Chip>;
}

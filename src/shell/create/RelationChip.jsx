import { Chip } from '../../ui-kit/Chip/index.jsx';

const TEXT = { issue: 'Related to', sub: 'Sub-issue of', parent: 'Parent of', blocked: 'Blocked by', blocking: 'Blocks' };
/** Shows the relation a "Create related" dialog will write when the issue is created (spec 4.5). */
export function RelationChip({ relation }) {
  return <Chip tone="accent" icon="link">{TEXT[relation.kind]} {relation.key}</Chip>;
}

import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';

/** Documents tab (Phase 2 docs): lists documents of the project's teams and links to the docs area. */
export function DocsTab({ p }) {
  const docs = useSelector(sel.docs.selectAll).filter((d) => p.teamIds.includes(d.teamId));
  if (!docs.length) return <EmptyState icon="book" title="No documents" description="Documents linked to this project show here." />;
  return <div>{docs.map((d) => <MiniRow key={d.id} leading={<Icon name="book" />} title={d.title} meta={d.updatedAt.slice(0, 10)} trailing={<Chip>Phase 2</Chip>} />)}</div>;
}

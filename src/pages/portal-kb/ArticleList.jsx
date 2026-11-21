import { Icon } from '../../ui-kit/Icon/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { AUDIENCE_ICON } from '../../store/kbMeta.js';

export function ArticleList({ items, onOpen }) {
  return (
    <ul style={{ listStyle: 'none', display: 'grid', gap: 4 }} aria-label="Articles">
      {items.map((a) => (
        <li key={a.id}><Button variant="ghost" block onClick={() => onOpen(a.id)}><Icon name={AUDIENCE_ICON[a.audience]} size={14} /> {a.title}</Button></li>
      ))}
    </ul>
  );
}

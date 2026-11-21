import { Icon } from '../Icon/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/** @param {{items:{label:string, href?:string, onClick?:()=>void}[], label?:string}} props */
export function Breadcrumbs({ items, label }) {
  const L = useKitLabels();
  label ??= L.breadcrumb;
  return (
    <nav aria-label={label}>
      <ol className="dq-crumbs">
        {items.map((it, i) => (
          <li key={i}>
            {i > 0 && <Icon name="chevronRight" size={12} />}
            {i === items.length - 1 ? <span aria-current="page" className="dq-crumbs__cur">{it.label}</span>
              : <a href={it.href || '#'} onClick={it.onClick}>{it.label}</a>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

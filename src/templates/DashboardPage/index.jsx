import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import './styles.css';

/**
 * Widget grid. widget: {id,title,span?:1|2|3,node,actions?}
 * Pass `children` (e.g. a WidgetGrid) to replace the simple card grid; `filters` renders a bar under the header.
 * @param {{title:string, toolbar?:any, actions?:any, filters?:any, children?:any, widgets?:{id:string,title:string,span?:number,node:any,actions?:any}[]}} props
 */
export function DashboardPage({ title, toolbar, widgets = [], actions, filters, children }) {
  return (
    <div className="dq-dash">
      <header className="dq-dash__head"><h1 className="dq-dash__title">{title}</h1><div className="dq-dash__acts">{toolbar}{actions}</div></header>
      {filters && <div className="dq-dash__filters">{filters}</div>}
      {children}
      {!children && <div className="dq-dash__grid">
        {widgets.map((w) => <div key={w.id} style={{ gridColumn: `span ${w.span || 1}` }}><SectionCard title={w.title} actions={w.actions}>{w.node}</SectionCard></div>)}
      </div>}
    </div>
  );
}

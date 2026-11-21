import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DraftPublishBar } from '../../ui-kit/DraftPublishBar/index.jsx';
import './styles.css';
import { useKitLabels } from '../../ui-kit/_core/labels.jsx';

/**
 * Settings template: anchor nav + stacked SectionCards + optional draft bar.
 * @param {{title:string, description?:string, sections:{id:string,title:string,description?:string,content:any,actions?:any}[], draft?:any}} props
 */
export function SettingsPage({ title, description, sections, draft }) {
  const L = useKitLabels();
  return (
    <div className="dq-sp">
      <nav className="dq-sp__nav" aria-label={L.sections}>{sections.map((s) => <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); e.currentTarget.getRootNode().getElementById?.(s.id)?.scrollIntoView({ block: 'start' }); }}>{s.title}</a>)}</nav>
      <div className="dq-sp__main">
        <header><h1 className="dq-sp__title">{title}</h1>{description && <p className="dq-sp__desc">{description}</p>}</header>
        {sections.map((s) => <div key={s.id} id={s.id}><SectionCard title={s.title} description={s.description} actions={s.actions}>{s.content}</SectionCard></div>)}
        {draft && <DraftPublishBar {...draft} />}
      </div>
    </div>
  );
}

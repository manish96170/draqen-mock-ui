import { Icon } from '../Icon/index.jsx';
import { Input } from '../Input/index.jsx';
import './styles.css';
import { useKitLabels } from '../_core/labels.jsx';

/**
 * Settings layout: grouped left menu (+ search) and content area. Store-free; locked items stay visible with a plan hint.
 * @param {{groups:{id:string,label:string,items:{id:string,label:string,href:string,active?:boolean,lock?:string,note?:string}[]}[], query?:string, onQuery?:(q:string)=>void, searchLabel?:string, navLabel?:string, empty?:string, heading?:string, children:any}} props
 */
export function SettingsLayout({ groups, query = '', onQuery, searchLabel, navLabel, empty, heading, children }) {
  const L = useKitLabels();
  searchLabel ??= L.search_settings;
  navLabel ??= L.settings;
  empty ??= L.no_settings;
  return (
    <div className="dq-setnav">
      <nav className="dq-setnav__menu" aria-label={navLabel}>
        {heading && <div className="dq-setnav__label" style={{ paddingBottom: 0 }}>{heading}</div>}
        {onQuery && <Input type="search" value={query} placeholder={searchLabel} aria-label={searchLabel} onChange={(e) => onQuery(e.target.value)} />}
        {groups.map((g) => (
          <div key={g.id} className="dq-setnav__group" role="group" aria-label={g.label}>
            <div className="dq-setnav__label">{g.label}</div>
            {g.items.map((i) => (
              <a key={i.id} href={i.href} className="dq-setnav__item" aria-current={i.active ? 'page' : undefined}>
                <span>{i.label}</span>{i.note && <span className="dq-setnav__note">{i.note}</span>}{i.lock && <span className="dq-setnav__lock" title={i.lock}><Icon name="lock" size={12} title={i.lock} /></span>}
              </a>
            ))}
          </div>
        ))}
        {groups.length === 0 && <div className="dq-setnav__empty">{empty}</div>}
      </nav>
      <div className="dq-setnav__content">{children}</div>
    </div>
  );
}

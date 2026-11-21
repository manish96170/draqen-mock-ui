import { Popover } from '../Popover/index.jsx';
import { Button } from '../Button/index.jsx';
import { Select } from '../Select/index.jsx';
import { Switch } from '../Switch/index.jsx';
import { SortableList } from '../SortableList/index.jsx';
import './styles.css';

const opts = (pairs) => pairs.map(([id, label]) => ({ id, label }));
export const GROUP_OPTIONS = opts([['none', 'No grouping'], ['review_state', 'Review state'], ['status', 'Status'], ['author', 'Author'], ['repo', 'Repository'], ['team', 'Team'], ['project', 'Project'], ['size', 'Size'], ['priority', 'Priority'], ['checks', 'Checks'], ['label', 'Provider label']]);
export const SORT_OPTIONS = opts([['updated', 'Last activity'], ['created', 'Created'], ['size', 'Size'], ['risk', 'Risk'], ['priority', 'Priority'], ['title', 'Title']]);
const FIELDS = [['repo', 'Repository'], ['failed', 'Failed checks'], ['preview', 'Preview links']];
const Row = ({ label, children }) => <label className="dq-rdm__r"><span>{label}</span>{children}</label>;

/**
 * Display options of the Reviews list: grouping, sub-grouping, ordering, show draft / closed / snoozed, extra fields,
 * team review requests (list / badge) and the tab order (drag, or Alt+Up / Alt+Down). `display` is the per-tab object, `tabs` = [{id,label}] in order.
 * @param {{display:any, onDisplay:(patch:any)=>void, tabs:{id:string,label:string}[], onTabs:(ids:string[])=>void, teamRequests:{list:boolean,badge:boolean}, onTeamRequests:(patch:any)=>void}} props
 */
export function ReviewDisplayMenu({ display: d, onDisplay, tabs, onTabs, teamRequests, onTeamRequests }) {
  return (
    <Popover label="Display options" trigger={<Button icon="settings" aria-haspopup="dialog">Display</Button>}>
      {() => (
        <div className="dq-rdm">
          <Row label="Grouping"><Select aria-label="Group by" value={d.group} options={GROUP_OPTIONS} onChange={(group) => onDisplay({ group, sub: group === d.sub ? 'none' : d.sub })} /></Row>
          <Row label="Sub-grouping"><Select aria-label="Sub-group by" value={d.sub} disabled={d.group === 'none'} options={GROUP_OPTIONS.filter((o) => o.id !== d.group)} onChange={(sub) => onDisplay({ sub })} /></Row>
          <Row label="Ordering"><Select aria-label="Order by" value={d.sort} options={SORT_OPTIONS} onChange={(sort) => onDisplay({ sort })} /></Row>
          <Switch label="Show drafts" checked={d.drafts} onChange={(drafts) => onDisplay({ drafts })} />
          <Switch label="Show merged and closed" checked={d.closed} onChange={(closed) => onDisplay({ closed })} />
          <Switch label="Show snoozed" checked={d.snoozed} onChange={(snoozed) => onDisplay({ snoozed })} />
          <fieldset className="dq-rdm__f"><legend>Extra fields</legend>
            {FIELDS.map(([k, label]) => <Switch key={k} label={label} checked={!!d.fields[k]} onChange={(v) => onDisplay({ fields: { ...d.fields, [k]: v } })} />)}
          </fieldset>
          <fieldset className="dq-rdm__f"><legend>Team review requests</legend>
            <Switch label="Show in the To review list" checked={teamRequests.list} onChange={(list) => onTeamRequests({ list })} />
            <Switch label="Count in the sidebar badge" checked={teamRequests.badge} disabled={!teamRequests.list} onChange={(badge) => onTeamRequests({ badge })} />
            <p className="dq-rdm__hint">Only teams of 10 people or fewer create requests for you.</p>
          </fieldset>
          <div className="dq-rdm__f"><span>Tab order (drag, or Alt+Up / Alt+Down)</span>
            <SortableList label="Tab order" items={tabs} onReorder={(next) => onTabs(next.map((t) => t.id))} renderItem={(t) => <span>{t.label}</span>} />
          </div>
        </div>
      )}
    </Popover>
  );
}

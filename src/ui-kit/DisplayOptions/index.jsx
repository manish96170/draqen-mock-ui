import { Popover } from '../Popover/index.jsx';
import { Button } from '../Button/index.jsx';
import { IconButton } from '../IconButton/index.jsx';
import { Select } from '../Select/index.jsx';
import { Checkbox } from '../Checkbox/index.jsx';
import { cx } from '../_core/cx.js';
import './styles.css';

export const GROUPINGS = [['none', 'No grouping'], ['status', 'Status'], ['statusType', 'Status type'], ['assignee', 'Assignee'], ['priority', 'Priority'], ['project', 'Project'], ['cycle', 'Cycle'], ['type', 'Type'], ['parent', 'Parent issue'], ['team', 'Team']];
/** Grouping choices for a layout and scope: Parent issue only with the board, Team only when the scope spans several teams (F08b section 3). */
export const groupingChoices = ({ layout, multiTeam } = {}) => GROUPINGS.filter(([id]) => (id !== 'parent' || layout === 'board') && (id !== 'team' || multiTeam));
export const ORDERINGS = [['updatedAt', 'Updated'], ['createdAt', 'Created'], ['priority', 'Priority'], ['title', 'Title'], ['key', 'Number'], ['manual', 'Manual']];
export const COMPLETED = [['all', 'All'], ['1d', 'Past day'], ['7d', 'Past week'], ['30d', 'Past month'], ['current_cycle', 'Current cycle'], ['none', 'None']];
export const NESTED = [['all', 'All'], ['matching', 'Matching only'], ['hide', 'Hide']];
export const PILLS = [['project', 'Project'], ['cycle', 'Cycle'], ['labels', 'Labels'], ['due', 'Due date'], ['assignee', 'Assignee'], ['created', 'Created'], ['updated', 'Updated'], ['creator', 'Creator'], ['release', 'Release'], ['links', 'Links'], ['timeInStatus', 'Time in status'], ['prs', 'Pull requests']];

const Row = ({ label, children }) => <div className="dq-disp__row"><span className="dq-disp__label">{label}</span><div className="dq-disp__ctl">{children}</div></div>;
const opts = (l) => l.map(([id, label]) => ({ id, label }));

/**
 * Display options (spec issue-list-surfaces 5): grouping and its order, ordering, completed issues, triage, nested sub-issues, empty groups and the display property pills.
 * `footer` is an optional slot below the options (Reset to default, Set as default). `layout` and `multiTeam` decide whether Parent issue and Team are offered. `value` = {groupBy, sortField, sortDir, groupOrderDir, completedWindow, showTriage, nested, showEmptyGroups, props[]}; `onChange(patch)` receives only what changed.
 */
export function DisplayOptions({ value, onChange, hiddenGroups = 0, onShowHidden, label = 'Display', open, onOpenChange, layout, multiTeam, footer }) {
  const flip = (k) => onChange({ [k]: value[k] === 'desc' ? 'asc' : 'desc' });
  const toggle = (id) => onChange({ props: value.props.includes(id) ? value.props.filter((x) => x !== id) : [...value.props, id] });
  return (
    <Popover label={label} open={open} onOpenChange={onOpenChange} trigger={<Button size="sm" icon="sort">{label}</Button>}>
      <div className="dq-disp">
        <Row label="Grouping"><Select aria-label="Grouping" value={value.groupBy} onChange={(v) => onChange({ groupBy: v })} options={opts(groupingChoices({ layout, multiTeam }))} />
          <IconButton size="sm" icon={value.groupOrderDir === 'desc' ? 'chevronDown' : 'chevronUp'} label={`Group order: ${value.groupOrderDir === 'desc' ? 'descending' : 'ascending'}`} onClick={() => flip('groupOrderDir')} /></Row>
        <Row label="Ordering"><Select aria-label="Ordering" value={value.sortField} onChange={(v) => onChange({ sortField: v })} options={opts(ORDERINGS)} />
          <IconButton size="sm" icon={value.sortDir === 'desc' ? 'chevronDown' : 'chevronUp'} label={`Order: ${value.sortDir === 'desc' ? 'descending' : 'ascending'}`} onClick={() => flip('sortDir')} /></Row>
        <Row label="Completed issues"><Select aria-label="Completed issues" value={value.completedWindow} onChange={(v) => onChange({ completedWindow: v })} options={opts(COMPLETED)} /></Row>
        <Row label="Nested sub-issues"><Select aria-label="Nested sub-issues" value={value.nested} onChange={(v) => onChange({ nested: v })} options={opts(NESTED)} /></Row>
        <Checkbox checked={value.showTriage} onChange={(v) => onChange({ showTriage: v })} label="Show triage issues" />
        <Checkbox checked={value.showEmptyGroups} onChange={(v) => onChange({ showEmptyGroups: v })} label="Show empty groups" />
        {hiddenGroups > 0 && <Button size="sm" variant="ghost" onClick={onShowHidden}>Show {hiddenGroups} hidden group{hiddenGroups > 1 ? 's' : ''}</Button>}
        <div role="group" aria-label="Display properties" className="dq-disp__pills">
          <span className="dq-disp__label">Display properties</span>
          {PILLS.map(([id, l]) => <button key={id} type="button" aria-pressed={value.props.includes(id)} className={cx('dq-disp__pill', value.props.includes(id) && 'is-on')} onClick={() => toggle(id)}>{l}</button>)}
        </div>
        {footer && <div className="dq-disp__foot">{footer}</div>}
      </div>
    </Popover>
  );
}

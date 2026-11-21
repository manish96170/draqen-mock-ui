import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Kbd } from '../../ui-kit/Kbd/index.jsx';
import { SourceBadge } from '../../ui-kit/SourceBadge/index.jsx';
import { TYPES } from './model.js';

export function InboxToolbar({ inbox, customer }) {
  const { reviews, tab, setTab, counts, types, toggleType, group, setGroup, markAllRead } = inbox;
  const tabs = [{ id: 'unread', label: 'Unread', count: counts.unread }, { id: 'all', label: 'All', count: counts.all }, { id: 'snoozed', label: 'Snoozed', count: counts.snoozed }];
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <Tabs tabs={tabs} value={tab} onChange={setTab} label="Inbox filter" />
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {!customer && <Switch checked={group} onChange={setGroup} label="Group by issue" />}
          <Button size="sm" onClick={markAllRead}>Mark all read <Kbd>Alt+U</Kbd></Button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="group" aria-label="Filter by type">
        {TYPES.filter((x) => (!customer || ['reply', 'status_change'].includes(x.id)) && (!x.review || reviews)).map((x) => (
          <Chip key={x.id} icon={x.icon} tone={types.includes(x.id) ? 'accent' : 'neutral'} onClick={() => toggleType(x.id)} aria-pressed={types.includes(x.id)}>{x.label}</Chip>
        ))}
        {!customer && <SourceBadge source="locked" text="SLA warnings managed by admin" from="Workspace" />}
      </div>
    </div>
  );
}

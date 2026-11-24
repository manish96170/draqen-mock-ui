import { useSelector } from 'react-redux';
import { SettingsPage } from '../../templates/index.js';
import { MatrixTable } from '../../ui-kit/MatrixTable/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { sel } from '../../store/selectors.js';
import { useStructure } from '../../store/structure.js';

export const settings = { group: 'Workspace', label: 'Notification defaults', order: 55, perm: 'admin.settings' };

const CH = { inbox: 'Inbox', email: 'Email', slack: 'Slack', teams: 'Teams', push: 'Push' };

export default function AdminNotificationsPage() {
  const { s, patch } = useStructure();
  const teams = useSelector(sel.teams.selectAll);
  const n = s.notifications;
  const set = (p) => patch({ notifications: { ...n, ...p } });
  const k = (ev, ch) => `${ev}:${ch}`;
  const chOn = (ch) => (n.channelsOn || n.channels).includes(ch);
  const toggleCh = (ch, v) => set({ channelsOn: v ? [...new Set([...(n.channelsOn || n.channels), ch])] : (n.channelsOn || n.channels).filter((c) => c !== ch) });
  const addOverride = () => set({ teamOverrides: [...n.teamOverrides, { team: teams[0].key, event: 'comment', channel: 'email', on: false }] });
  return (
    <SettingsPage title="Notifications" description="Workspace defaults for what people hear about and where. People can only narrow these defaults; locked types cannot be switched off." sections={[
      { id: 'defaults', title: 'Workspace defaults', description: 'The matrix of event by channel that new members start with.', content: (
        <MatrixTable label="Default notifications" rows={n.events.map(([id, label]) => ({ id, label }))} cols={n.channels.filter(chOn).map((c) => ({ id: c, label: CH[c] }))}
          renderCell={(r, c) => {
            const lock = n.locked.includes(k(r.id, c.id));
            return <Stack gap="2" justify="center"><Switch label="" aria-label={`${r.label} by ${c.label}`} disabled={lock} checked={lock || !!n.defaults[k(r.id, c.id)]} onChange={(v) => set({ defaults: { ...n.defaults, [k(r.id, c.id)]: v } })} />
              {lock && <Chip tone="warning" icon="lock">Locked</Chip>}</Stack>;
          }} />) },
      { id: 'channels', title: 'Channels', description: 'A channel that is off here is hidden from everyone. Slack and Teams need the integration to be installed.', content: (
        <Stack dir="col" align="stretch" gap="3">{n.channels.map((c) => <SettingRow key={c} label={CH[c]} hint={c === 'slack' || c === 'teams' ? 'Needs the integration' : c === 'push' ? 'Web push, after the user allows it' : ''}>
          <Switch label={CH[c]} checked={chOn(c)} disabled={c === 'inbox'} onChange={(v) => toggleCh(c, v)} /></SettingRow>)}</Stack>) },
      { id: 'digest', title: 'Digest', content: <SettingRow label="Email digest"><Select aria-label="Digest" value={n.digest} onChange={(v) => set({ digest: v })} options={[{ id: 'off', label: 'Off' }, { id: 'daily', label: 'Daily' }, { id: 'weekly', label: 'Weekly' }]} /></SettingRow> },
      { id: 'quiet', title: 'Quiet hours', description: 'Default quiet hours for new members. Locked types still arrive.', content: <>
        <SettingRow label="Quiet hours"><Switch label="Enabled" checked={n.quietEnabled} onChange={(v) => set({ quietEnabled: v })} /></SettingRow>
        <SettingRow label="From"><Input aria-label="Quiet from" type="time" value={n.quietFrom} disabled={!n.quietEnabled} onChange={(e) => set({ quietFrom: e.target.value })} /></SettingRow>
        <SettingRow label="To"><Input aria-label="Quiet to" type="time" value={n.quietTo} disabled={!n.quietEnabled} onChange={(e) => set({ quietTo: e.target.value })} /></SettingRow></> },
      { id: 'teams', title: 'Per-team overrides', description: 'A team can narrow the workspace defaults for its own members.', actions: <Button size="sm" onClick={addOverride}>Add override</Button>,
        content: n.teamOverrides.length ? <SimpleTable label="Team overrides" rows={n.teamOverrides.map((o, i) => ({ ...o, id: String(i), state: o.on ? 'On' : 'Off' }))} columns={[{ id: 'team', header: 'Team' }, { id: 'event', header: 'Event' }, { id: 'channel', header: 'Channel' }, { id: 'state', header: 'Default' }]} />
          : <Banner tone="info">No team overrides.</Banner> },
    ]} />
  );
}

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { settingsActions } from '../../store/index.js';
import { RealtimeSection } from '../../realtime/RealtimeSettings.jsx';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { useStructure } from '../../store/structure.js';
import { epicsOn } from '../../store/hierarchy.js';
import { SEEDS } from '../../data/seeds/index.js';
import { useT } from '../../i18n/index.jsx';
import { Control } from './Control.jsx';
import { MembersTab, WorkflowTab } from './SpecialTabs.jsx';
import { ReviewsTab } from './ReviewsTab.jsx';

const SET = SEEDS.adminConfig.teamSettings;
const TABS = ['General', 'Members', 'Workflow', 'Cycles', 'Triage', 'Estimates', 'Service desk', 'Defaults', 'Git', 'Reviews', 'Collaboration', 'Realtime'];

export function TeamSettings({ team, crumbs }) {
  const t = useT();
  const [tab, setTab] = useState('General');
  const [over, setOver] = useState({});
  const dispatch = useDispatch();
  const rt = useSelector((x) => x.settings.realtime);
  const mine = rt.teams?.[team.id] || {};
  const { s: st, setting } = useStructure();
  const epics = epicsOn(team, st.settings);
  const ok = (tab, label) => `${team.id}/${tab}/${label}`;
  return (
    <ListPage title={`${team.name} · ${t('admin.group.teams')}`} subtitle={crumbs} toolbar={<Tabs label="Team settings" tabs={TABS.map((x) => ({ id: x, label: x }))} value={tab} onChange={setTab} />}>
      {tab === 'General' && (
        <SectionCard title="Epics" description="The Epic is an issue type. It belongs to this team and may link to one project. Off by default.">
          <SettingRow label="Enable epics for this team" hint="Adds the Epic field to issues of this team (team_issue_types)" source="overridden" from="Team">
            <Switch label={`Epics for ${team.name}`} checked={epics} onChange={(v) => setting({ epicTeams: v ? [...new Set([...st.settings.epicTeams, team.key])] : st.settings.epicTeams.filter((x) => x !== team.key) })} />
          </SettingRow>
        </SectionCard>
      )}
      <TabPanel id="Members" value={tab}><MembersTab team={team} /></TabPanel>
      <TabPanel id="Workflow" value={tab}><WorkflowTab /></TabPanel>
      <TabPanel id="Reviews" value={tab}><ReviewsTab team={team} /></TabPanel>
      <TabPanel id="Realtime" value={tab}>
        <SectionCard title="Realtime" description="Overrides the workspace transport for this team.">
          <RealtimeSection rt={rt} value={mine} scope={team.name} onChange={(p) => dispatch(settingsActions.set({ realtime: { ...rt, teams: { ...rt.teams, [team.id]: { ...mine, ...p } } } }))} />
        </SectionCard>
      </TabPanel>
      {Object.keys(SET).map((k) => {
        
        return (
          <TabPanel key={k} id={k} value={tab}>
            <SectionCard title={k} description="Effective value and where it comes from. Simple settings save immediately.">
              {k === 'Estimates' && <Banner tone="info">Time tracking is locked by plan.</Banner>}
              {SET[k].map(([label, def, from, locked]) => {
                const id = ok(k, label);
                const own = id in over;
                return (
                  <SettingRow key={label} label={label} source={locked ? 'locked' : own || from === 'team' ? 'overridden' : 'inherited'} from={locked ? 'Plan' : 'Workspace'} onReset={() => setOver(({ [id]: _, ...r }) => r)}>
                    <Control value={own ? over[id] : def} locked={locked} label={label} onChange={(v) => setOver({ ...over, [id]: v })} />
                  </SettingRow>
                );
              })}
            </SectionCard>
          </TabPanel>
        );
      })}
    </ListPage>
  );
}

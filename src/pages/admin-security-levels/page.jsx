import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { SECURITY_LEVELS, LEVEL_MEMBERS } from '../../data/seeds/access.js';
import { Levels } from './Levels.jsx';
import { Members } from './Members.jsx';
import { Preview } from './Preview.jsx';
import { Defaults } from './Defaults.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'security', label: 'Issue security levels', order: 20, feature: 'audit', perm: 'admin.access' };
const TABS = [{ id: 'levels', label: 'Levels' }, { id: 'members', label: 'Members' }, { id: 'defaults', label: 'Defaults' }, { id: 'preview', label: 'Who can see it' }];

export default function AdminSecurityLevelsPage() {
  const t = useT();
  const [tab, setTab] = useState('levels');
  const [levels, setLevels] = usePersistentState('admin-security-levels.levels', SECURITY_LEVELS);
  const [members, setMembers] = usePersistentState('admin-security-levels.members', LEVEL_MEMBERS);
  const [selected, setSelected] = useState('sl1');
  const level = levels.find((l) => l.id === selected) || levels[0];
  const list = members[level.id] || [];
  return (
    <ListPage title={t('admin.levels.title')} subtitle={level.name} toolbar={<Tabs label={t('admin.levels.title')} tabs={TABS} value={tab} onChange={setTab} />}>
      <TabPanel id="levels" value={tab}><Levels levels={levels} setLevels={setLevels} selected={level.id} onSelect={setSelected} /></TabPanel>
      <TabPanel id="members" value={tab}><Members level={level} members={list} onChange={(m) => setMembers((p) => ({ ...p, [level.id]: m }))} /></TabPanel>
      <TabPanel id="defaults" value={tab}><Defaults levels={levels} /></TabPanel>
      <TabPanel id="preview" value={tab}><Preview level={level} members={list} adminsSeeAll /></TabPanel>
    </ListPage>
  );
}

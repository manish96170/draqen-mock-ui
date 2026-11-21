import { useState } from 'react';
import { useSelector } from 'react-redux';
import { PreferencesPage } from '../../templates/index.js';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { sel } from '../../store/index.js';
import { personaById } from '../../personas/index.js';
import { useT } from '../../i18n/index.jsx';
import { SESSIONS, newKey } from './data.js';
import { usePersistentState } from '../../store/usePersistentState.js';

export default function PreferencesAccount() {
  const t = useT();
  const toast = useToast();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const me = useSelector((s) => (persona.memberId ? sel.members.selectById(s, persona.memberId) : null));
  const [sessions, setSessions] = usePersistentState('preferences-account.sessions', SESSIONS);
  const [keys, setKeys] = useState([]);
  const [name, setName] = useState('');
  const create = () => { const k = newKey(name || 'Personal key'); setKeys([k, ...keys]); setName(''); toast.push({ title: t('prefs.key.created', { token: k.token }), kind: 'success', duration: 0 }); };
  return (
    <PreferencesPage active="preferences-account" t={t} title={t('prefs.account')} description={t('prefs.account.desc')}>
      <SectionCard title={t('prefs.profile')}>
        <SettingRow label={t('prefs.profile.name')} source="locked" from={t('prefs.managed_host')}><Input readOnly aria-label={t('prefs.profile.name')} value={me?.name || persona.label} /></SettingRow>
        <SettingRow label={t('prefs.profile.email')} source="locked" from={t('prefs.managed_host')}><Input readOnly aria-label={t('prefs.profile.email')} value={me?.email || `${persona.id}@example.com`} /></SettingRow>
        <SettingRow label={t('prefs.2fa')} source="locked" from={t('prefs.managed_host')}><Chip tone="success" icon="check">{t('prefs.2fa.on')}</Chip></SettingRow>
      </SectionCard>
      <SectionCard title={t('prefs.sessions')} actions={<Button variant="danger" onClick={() => setSessions(sessions.filter((x) => x.current))}>{t('prefs.sessions.revoke_all')}</Button>}>
        {sessions.map((r) => (
          <MiniRow key={r.id} leading={<Icon name="settings" />} title={<>{r.device} {r.current && <Chip tone="accent">{t('prefs.this_device')}</Chip>}</>} meta={`${r.where} · ${r.seen}`}
            trailing={!r.current && <Button size="sm" variant="ghost" onClick={() => setSessions(sessions.filter((x) => x.id !== r.id))}>{t('prefs.revoke')}</Button>} />
        ))}
      </SectionCard>
      <SectionCard title={t('prefs.api_keys')} description={t('prefs.api_keys.desc')}>
        <Stack gap="3" wrap align="end"><FormField label={t('prefs.key_name')}><Input value={name} onChange={(e) => setName(e.target.value)} /></FormField><Button variant="primary" onClick={create}>{t('prefs.key.create')}</Button></Stack>
        {keys.map((k) => <SettingRow key={k.id} label={k.name} hint={k.masked} source="overridden" onReset={() => setKeys(keys.filter((x) => x.id !== k.id))} resetLabel={t('prefs.revoke')}><Chip>{t('prefs.key.scope')}</Chip></SettingRow>)}
      </SectionCard>
    </PreferencesPage>
  );
}

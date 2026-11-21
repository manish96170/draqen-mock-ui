import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PROVIDER_FIELDS, PROVIDER_LABEL } from '../../data/seeds/access.js';

/** Config form for one realm + mocked "test login". */
export function RealmForm({ realm, onChange, onSave }) {
  const [result, setResult] = useState(null);
  const missing = PROVIDER_FIELDS[realm.provider].filter((k) => !realm.config[k]);
  const test = () => setResult(missing.length ? { tone: 'danger', msg: `Test login failed: missing ${missing.join(', ')}` } : { tone: 'success', msg: 'Test login succeeded. Token claims mapped to ada@acme.test.' });
  const setCfg = (k, v) => onChange({ ...realm, config: { ...realm.config, [k]: v } });
  return (
    <SectionCard title={realm.name} description={`${PROVIDER_LABEL[realm.provider]} for ${realm.memberType} members`}
      actions={<Chip tone={realm.enabled ? 'success' : 'neutral'}>{realm.enabled ? 'Enabled' : 'Disabled'}</Chip>}
      footer={<><Button onClick={test}>Test login</Button><Button variant="primary" onClick={onSave}>Save realm</Button></>}>
      <Stack dir="col" align="stretch" gap="5">
        {PROVIDER_FIELDS[realm.provider].map((k) => (
          <FormField key={k} label={k} required error={result?.tone === 'danger' && missing.includes(k) ? 'Required' : ''}>
            <Input type={/secret|apiKey/.test(k) ? 'password' : 'text'} value={realm.config[k]} onChange={(e) => setCfg(k, e.target.value)} />
          </FormField>))}
        <Switch label="Enabled" checked={realm.enabled} onChange={(v) => onChange({ ...realm, enabled: v })} />
        <Switch label="Enforce two-factor authentication" checked={realm.enforce2fa} onChange={(v) => onChange({ ...realm, enforce2fa: v })} />
        {result && <Banner tone={result.tone}>{result.msg}</Banner>}
      </Stack>
    </SectionCard>
  );
}

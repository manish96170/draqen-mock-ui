import { useState } from 'react';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { ColorSwatchPicker } from '../../ui-kit/ColorSwatchPicker/index.jsx';
import { ContrastCheck } from '../../ui-kit/ContrastCheck/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';

export const LogoSection = () => (
  <>
    <Avatar name="Acme" size={40} />
    <Button>Upload logo</Button> <Button>Upload favicon</Button>
  </>
);

export const ColorSection = ({ b, p }) => (
  <>
    <FormField label="Accent colour"><ColorSwatchPicker label="Accent" value={b.accent} onChange={(accent) => p({ accent })} /></FormField>
    <FormField label="Text on accent"><ColorSwatchPicker label="Text on accent" colors={['#ffffff', '#111111']} value={b.onAccent} onChange={(onAccent) => p({ onAccent })} /></FormField>
    <ContrastCheck fg={b.onAccent} bg={b.accent} sample="Primary button" />
    <Switch label="Follow host theme when embedded" checked={b.followHost} onChange={(followHost) => p({ followHost })} />
  </>
);

export function DomainSection({ b, p }) {
  const [state, setState] = useState('pending');
  return (
    <>
      <FormField label="Custom domain"><Input value={b.domain} onChange={(e) => { p({ domain: e.target.value }); setState('pending'); }} /></FormField>
      <p>Add: <code>CNAME {b.domain} → edge.draqen.test</code> and <code>TXT _draqen.{b.domain} = verify-7f3a</code></p>
      <Chip tone={state === 'ok' ? 'success' : 'warning'} icon={state === 'ok' ? 'check' : 'clock'}>{state === 'ok' ? 'Verified · certificate issued' : 'Pending DNS verification'}</Chip>{' '}
      <Button onClick={() => setState('ok')}>Verify</Button>
      {state === 'ok' && <Banner tone="info">Domain added to the CORS allow-list.</Banner>}
    </>
  );
}

export const EmailPreview = ({ b, p }) => (
  <>
    <FormField label="Sender name"><Input value={b.sender} onChange={(e) => p({ sender: e.target.value })} /></FormField>
    <SectionCard title={`From: ${b.sender} <no-reply@${b.domain}>`}>
      <Button variant="primary" style={{ background: b.accent, color: b.onAccent }}>View ticket</Button>
      <p>Your request ACME-42 was updated.</p>
    </SectionCard>
  </>
);

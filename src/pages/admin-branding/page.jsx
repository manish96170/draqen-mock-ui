import { useState } from 'react';
import { SettingsPage } from '../../templates/index.js';
import { useT } from '../../i18n/index.jsx';
import { ColorSection, DomainSection, EmailPreview, LogoSection } from './Sections.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'workspace', label: 'Branding', order: 40, perm: 'admin.settings' };

export default function AdminBrandingPage() {
  const t = useT();
  const [b, setB] = usePersistentState('admin-branding.b', { accent: '#3e63dd', onAccent: '#ffffff', domain: 'support.acme.test', sender: 'Acme Support', followHost: false });
  const [saved, setSaved] = useState(b);
  const p = (x) => setB({ ...b, ...x });
  return (
    <SettingsPage title="Branding" description={`Inherits the deployment brand; override per ${t.term('workspace').toLowerCase()}.`}
      draft={{ dirty: JSON.stringify(b) !== JSON.stringify(saved), changes: 1, onPublish: () => setSaved(b), onDiscard: () => setB(saved), labels: { publish: 'Save' } }}
      sections={[
        { id: 'logo', title: 'Logo and favicon', content: <LogoSection /> },
        { id: 'colours', title: 'Colours and contrast', content: <ColorSection b={b} p={p} /> },
        { id: 'domain', title: 'Custom domain', content: <DomainSection b={b} p={p} /> },
        { id: 'email', title: 'Email template', content: <EmailPreview b={b} p={p} /> },
      ]} />
  );
}

import { SettingsPage } from '../../templates/index.js';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { SourceBadge } from '../../ui-kit/SourceBadge/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useT } from '../../i18n/index.jsx';
import { usePersistentState } from '../../store/usePersistentState.js';

export const settings = { group: 'security', label: 'Workspace security', order: 10, perm: 'admin.access' };
const INIT = { twofa: true, session: '12h', guestMax: '30', publicLinks: false, elevMax: '24', adminsSeeAll: true, hiddenCounts: true, anyDomain: false, ips: '' };
const opt = (a) => a.map((x) => ({ id: x, label: x }));

export default function AdminSecurityPolicyPage() {
  const t = useT();
  const toast = useToast();
  const [p, setP] = usePersistentState('admin-security-policy.p', INIT);
  const set = (k) => (v) => { setP((s) => ({ ...s, [k]: v })); toast.push({ title: 'Policy saved' }); };
  const sw = (k, label) => <Switch label={label} checked={p[k]} onChange={set(k)} />;
  return (
    <SettingsPage title={t('admin.policy.title')} description="Saved immediately. Every change is audited with before and after."
      sections={[
        { id: 'auth', title: 'Authentication', actions: <SourceBadge source="overridden" from="workspace" />, content: (
          <Stack dir="col" align="stretch" gap="5">{sw('twofa', 'Require two-factor authentication for internal members')}
            <FormField label="Session length"><Select value={p.session} onChange={set('session')} options={opt(['1h', '12h', '7d', '30d'])} /></FormField></Stack>) },
        { id: 'sharing', title: 'Guests and sharing', content: (
          <Stack dir="col" align="stretch" gap="5"><FormField label="Maximum guest access (days)" hint="Guests always need an expiry"><Input type="number" value={p.guestMax} onChange={(e) => set('guestMax')(e.target.value)} /></FormField>
            {sw('publicLinks', 'Allow public share links (never for restricted issues)')}</Stack>) },
        { id: 'elevation', title: 'Temporary elevation', content: <FormField label="Maximum duration (hours)"><Input type="number" value={p.elevMax} onChange={(e) => set('elevMax')(e.target.value)} /></FormField> },
        { id: 'levels', title: 'Issue security levels', content: <Stack dir="col" align="stretch" gap="5">{sw('adminsSeeAll', 'Owners and Admins see every level (security.admins_see_all)')}{sw('hiddenCounts', 'Show "restricted (not visible to you)" counts on dashboards')}</Stack> },
        { id: 'customers', title: 'Customer invitations', content: <Stack dir="col" align="stretch" gap="5"><Switch label="Allow invites to any domain (customers.invite_any_domain)" checked={p.anyDomain} disabled />
          <SourceBadge source="locked" text="Instance superadmin only" /></Stack> },
        { id: 'network', title: 'Network', content: <FormField label="IP allowlist (one CIDR per line)"><Textarea rows={3} value={p.ips} onChange={(e) => setP((s) => ({ ...s, ips: e.target.value }))} /></FormField> },
      ]} />
  );
}

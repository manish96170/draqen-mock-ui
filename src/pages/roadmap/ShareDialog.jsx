import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { SharePanel } from '../../ui-kit/SharePanel/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { NOW, DAY } from '../../data/prng.js';

/** Share roadmap as a read-only token link (expiry, revocable, optionally restricted to one customer organisation). */
export function ShareDialog({ open, onClose, share, customers, projects, canEdit, onCreate, onRevoke }) {
  const org = share && share.orgId && customers.find((c) => c.id === share.orgId);
  const linked = org ? projects.filter((p) => p.orgIds.includes(org.id)) : projects.filter((p) => p.customerVisible);
  const link = share && !share.revoked ? { url: `https://draqen.example.test/r/${share.token}`, expiresInDays: Math.max(1, Math.round((Date.parse(share.expires) - NOW) / DAY)), restrictCustomer: org?.name } : null;
  return (
    <Dialog open={open} onClose={onClose} size="lg" title="Share roadmap" description="Read-only. Internal projects are never included.">
      <Stack dir="col" gap="4" align="stretch">
        {link && linked.length === 0 && <Banner tone="warning" title="This share is empty">No projects are linked to {org?.name || 'a customer organisation'}. Link projects under Customer › Projects.</Banner>}
        {link && <Banner tone="info">{linked.length} project{linked.length === 1 ? '' : 's'} visible through this link.</Banner>}
        <EntitlementLock feature="roadmap" inline>
          <SharePanel grants={[]} readOnly targets={{ customer: customers.map((c) => ({ id: c.name, label: c.name })) }} onChange={() => {}} link={link} canLink={canEdit}
            lockedNote={<span>You need permission to create share links.</span>} onLink={(l) => onCreate({ ...l, orgId: customers.find((c) => c.name === l.restrictCustomer)?.id || null })} onRevoke={onRevoke} />
        </EntitlementLock>
      </Stack>
    </Dialog>
  );
}

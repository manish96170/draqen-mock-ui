import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { AccountStatusRow } from '../../ui-kit/AccountStatusRow/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { useReviewAccounts } from '../../store/useReviewAccounts.js';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';

/** Connected accounts: Draqen reads code and writes reviews with your own provider token. */
export function AccountsSection() {
  const acc = useReviewAccounts();
  const me = useSelector((s) => (acc.me ? sel.members.selectById(s, acc.me) : null));
  return (
    <SectionCard title="Connected accounts" description="Diffs are read and reviews are written with your own account at each provider. Draqen does not store the code.">
      {acc.providers.map((p) => (
        <AccountStatusRow key={p.id} provider={p.id} providerName={p.name} status={acc.mine(p.id)} handle={me ? acc.handle(me, p.id) : ''} canEdit onConnect={() => acc.connect(p.id)} onDisconnect={() => acc.disconnect(p.id)} />
      ))}
      <Banner tone="info">The Connect button stands in for the provider's OAuth redirect in this mock.</Banner>
    </SectionCard>
  );
}

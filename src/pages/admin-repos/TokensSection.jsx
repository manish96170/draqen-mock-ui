import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { AccountStatusRow } from '../../ui-kit/AccountStatusRow/index.jsx';
import { useReviewAccounts } from '../../store/useReviewAccounts.js';

/** "Uses your own provider token" per person: status per provider with connect / disconnect for the signed-in person only. */
export function TokensSection() {
  const acc = useReviewAccounts();
  return (
    <SectionCard title="Provider tokens per person" description="Each person reads code with their own provider token. A person without a token sees no code, whatever the repository settings say.">
      {acc.people.map((m) => acc.providers.slice(0, 3).map((p) => (
        <AccountStatusRow key={`${m.id}-${p.id}`} provider={p.id} providerName={p.name} person={m.name} personId={m.id} status={acc.status(m.id, p.id)} handle={acc.handle(m, p.id)}
          canEdit={m.id === acc.me} onConnect={() => acc.connect(p.id)} onDisconnect={() => acc.disconnect(p.id)} />
      )))}
    </SectionCard>
  );
}

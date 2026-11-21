import { EmptyState } from '../ui-kit/EmptyState/index.jsx';
import { Chip } from '../ui-kit/Chip/index.jsx';
import { useT } from '../i18n/index.jsx';

/** Default body for pages nobody has built yet. */
export function PageStub({ page }) {
  const t = useT();
  return (
    <div style={{ padding: 'var(--dq-space-8)' }}>
      <EmptyState icon="sparkle" title={`${page.title} · ${t('common.coming')}`}
        description={`Spec: docs/${page.doc}. Create src/pages/${page.id}/page.jsx to replace this stub.`}
        action={<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>{page.uses.map((u) => <Chip key={u}>{u}</Chip>)}</div>} />
    </div>
  );
}

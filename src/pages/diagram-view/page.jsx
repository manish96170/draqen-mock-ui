import { useEffect, useState } from 'react';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { MarkdownDoc } from '../../ui-kit/MarkdownDoc/index.jsx';
import { LargeDoc, isLargeDoc } from '../../ui-kit/LargeDoc/index.jsx';
import { Skeleton } from '../../ui-kit/Skeleton/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { findDoc, resolveDocLink } from '../../docsrc/catalog.js';
import { loadRaw } from '../../docsrc/sources.js';
import { useNavigate } from '../../router/index.jsx';

export default function DiagramViewPage({ params }) {
  const nav = useNavigate();
  const doc = findDoc(params.id);
  const [src, setSrc] = useState(null);
  useEffect(() => {
    setSrc(null);
    if (doc) loadRaw(doc.rel)?.then(setSrc);
  }, [doc]);
  if (!doc) return <EmptyState title="Document not found" description={params.id} />;
  const open = (href) => { const d = resolveDocLink(doc.rel, href); if (d) nav(`/diagram/${d.id}`); return !!d; };
  return (
    <DetailPage title={doc.title} meta={<Chip>{doc.rel}</Chip>}
      crumbs={<Breadcrumbs label="Document location" items={[{ label: 'Review hub', href: '#/hub' }, { label: 'Design docs', href: `#/diagrams${doc.tab === 'specs' ? '?tab=specs' : ''}` }, { label: doc.section }]} />}>
      {src == null ? <Skeleton lines={8} height={14} /> : isLargeDoc(src) ? <LargeDoc source={src} label={doc.title} onLink={open} /> : <MarkdownDoc source={src} label={doc.title} onLink={open} />}
    </DetailPage>
  );
}

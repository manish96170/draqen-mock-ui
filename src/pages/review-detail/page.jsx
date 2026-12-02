import { useState } from 'react';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { StackBar } from '../../ui-kit/StackBar/index.jsx';
import { providerUrl } from '../../store/useReviews.js';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { useReviewPage } from './useReviewPage.js';
import { OverviewTab } from './OverviewTab.jsx';
import { FilesTab } from './FilesTab.jsx';
import { GuideTab } from './GuideTab.jsx';
import { ReviewSidebar } from './ReviewSidebar.jsx';
import { PrMeta } from './PrMeta.jsx';

export default function ReviewDetailPage({ params }) {
  const p = useReviewPage(params.id);
  const [tab, setTab] = useState('overview');
  const [file, setFile] = useState(null);
  const { pr, mode, terms } = p;
  useKeyScope('reviews');
  useAction('review.openProvider', () => pr && window.open(providerUrl(pr), '_blank', 'noopener'));
  if (!pr) return <EmptyState icon="code" title="Change request not found" description="It may have been removed." />;
  if (mode.mode === 'off') return <EmptyState icon="lock" title="Reviews are off" description="An admin turned reviews off for this team (reviews.mode)." />;
  const code = mode.raw === 'full' || mode.raw === 'full_ai';
  const tabs = [{ id: 'overview', label: 'Overview' }, ...(code ? [{ id: 'files', label: 'Files', count: p.diff.files.length || undefined }] : []), ...(mode.raw === 'full_ai' ? [{ id: 'guide', label: 'Guide' }] : [])];
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: 'Reviews', href: '#/reviews' }, { label: `${pr.repo} ${terms.prefix}${pr.number}` }]} />}
      title={pr.title} meta={<PrMeta pr={pr} rv={p.rv} terms={terms} />}
      actions={<Button icon="link" kbd="Shift+O" onClick={() => window.open(providerUrl(pr), '_blank', 'noopener')}>{terms.open}</Button>}
      tabs={<><Tabs label="Review sections" tabs={tabs} value={tab} onChange={setTab} />{p.stack && <StackBar items={p.stack} currentId={pr.id} kind={pr.stack.kind} baseIsDefault={pr.base === 'main'} />}</>}
      sidebarOpen={tab !== 'files'} sidebar={<ReviewSidebar pr={pr} people={p.rv.people} issue={p.issue} rv={p.rv} terms={terms} />}>
      <TabPanel id="overview" value={tab}><OverviewTab {...p} /></TabPanel>
      <TabPanel id="files" value={tab}><EntitlementLock feature="reviews_full"><FilesTab {...p} people={p.rv.people} initialFile={file} /></EntitlementLock></TabPanel>
      <TabPanel id="guide" value={tab}><EntitlementLock feature="reviews_full"><GuideTab pr={pr} repo={p.repo} rv={p.rv} guide={p.diff.guide} onOpenFile={(f) => { setFile(f); setTab('files'); }} /></EntitlementLock></TabPanel>
    </DetailPage>
  );
}

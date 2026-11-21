import { useEffect, useState } from 'react';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { RichTextEditor } from '../../ui-kit/RichTextEditor/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { useKnowledge, kbActions } from '../../store/knowledge.js';
import { STATUS_TONE } from '../../store/kbMeta.js';
import { ArticleSidebar } from './ArticleSidebar.jsx';
import { VersionsTab } from './VersionsTab.jsx';
import { TranslationsTab } from './TranslationsTab.jsx';
import { FeedbackTab, SeoTab } from './FeedbackTab.jsx';

const NEXT = { draft: ['review', 'Request review'], review: ['published', 'Publish'], published: ['draft', 'Unpublish'], scheduled: ['draft', 'Cancel schedule'] };

export function ArticleEditor({ id, onBack, onSwitch }) {
  const { articles, versions } = useKnowledge();
  const a = articles.find((x) => x.id === id);
  const { can } = useCapabilities();
  const toast = useToast();
  const [tab, setTab] = useState('edit');
  const [body, setBody] = useState(a.body);
  useEffect(() => setBody(a.body), [a.id, a.body]);
  const ro = !can('comment.internal');
  const canPublish = can('admin.settings');
  const [next, label] = NEXT[a.status];
  const move = () => {
    if (next === 'published' && !canPublish) return toast.push({ title: 'Only publishers can publish', kind: 'error' });
    kbActions.update(a.id, { status: next, body });
    toast.push({ title: `${a.title}: ${next}` });
  };
  const save = () => { kbActions.saveVersion({ ...a, body }); kbActions.update(a.id, { body }); toast.push({ title: 'Saved as new version' }); };
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: 'Knowledge base', href: '#/kb', onClick: (e) => { e.preventDefault(); onBack(); } }, { label: a.title }]} />}
      title={<Input variant="title" aria-label="Title" value={a.title} readOnly={ro} onChange={(e) => kbActions.update(a.id, { title: e.target.value })} />}
      meta={<><Chip tone={STATUS_TONE[a.status]}>{a.status}</Chip><span>{a.lang}</span><span>v{versions.filter((v) => v.articleId === a.id).length}</span></>}
      actions={<><Button onClick={onBack}>Back</Button><Button disabled={ro || body === a.body} onClick={save}>Save</Button>
        <Button variant="primary" disabled={ro || (next === 'published' && !canPublish)} onClick={move}>{label}</Button></>}
      tabs={<Tabs label="Article sections" value={tab} onChange={setTab} tabs={[{ id: 'edit', label: 'Edit' }, { id: 'versions', label: 'Versions' }, { id: 'translations', label: 'Translations' }, { id: 'feedback', label: 'Feedback' }, { id: 'seo', label: 'SEO' }]} />}
      sidebar={<ArticleSidebar a={a} readOnly={ro} />}>
      {a.status === 'review' && <Banner tone="info" title="In review">{canPublish ? 'Publish or send it back to draft.' : 'A publisher must approve this article.'}</Banner>}
      <TabPanel id="edit" value={tab}><RichTextEditor value={a.body} label="Article body" minHeight={280} onChange={setBody} resetKey={a.updatedAt + a.body} /></TabPanel>
      <TabPanel id="versions" value={tab}><VersionsTab a={a} body={body} readOnly={ro} /></TabPanel>
      <TabPanel id="translations" value={tab}><EntitlementLock feature="kb_translations"><TranslationsTab a={a} onOpen={onSwitch} /></EntitlementLock></TabPanel>
      <TabPanel id="feedback" value={tab}><FeedbackTab a={a} /></TabPanel>
      <TabPanel id="seo" value={tab}><SeoTab a={a} readOnly={ro} /></TabPanel>
    </DetailPage>
  );
}

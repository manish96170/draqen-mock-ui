import { useMemo, useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { TreeView } from '../../ui-kit/TreeView/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { useKnowledge, kbActions } from '../../store/knowledge.js';
import { STATUSES, AUDIENCES, searchArticles } from '../../store/kbMeta.js';
import { useT } from '../../i18n/index.jsx';
import { columns } from './columns.jsx';
import { ArticleEditor } from './ArticleEditor.jsx';

export default function KnowledgeBasePage() {
  const t = useT();
  const { articles, categories } = useKnowledge();
  const [openId, setOpenId] = useState(null);
  const [tab, setTab] = useState('all');
  const [aud, setAud] = useState('all');
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  const [reviewOnly, setReviewOnly] = useState(false);
  const [sort, setSort] = useState({ id: 'updatedAt', dir: 'desc' });
  const rows = useMemo(() => {
    const inCat = (a) => !cat || a.category === cat || categories.find((c) => c.id === a.category)?.parentId === cat;
    const list = searchArticles(articles, q).filter((a) => inCat(a) && (tab === 'all' || a.status === tab) && (aud === 'all' || a.audience === aud) && (!reviewOnly || a.status === 'review'));
    const k = sort.id === 'updatedAt' ? 'updatedAt' : sort.id;
    return list.toSorted((a, b) => (String(a[k]) < String(b[k]) ? -1 : 1) * (sort.dir === 'asc' ? 1 : -1));
  }, [articles, categories, q, tab, aud, cat, reviewOnly, sort]);
  const count = (s) => articles.filter((a) => a.status === s).length;
  if (openId) return <ArticleEditor id={openId} onBack={() => setOpenId(null)} onSwitch={setOpenId} />;
  return (
    <EntitlementLock feature="knowledge_base">
      <ListPage title={t('nav.kb')} subtitle={`${rows.length} / ${articles.length}`}
        actions={<><Switch checked={reviewOnly} onChange={setReviewOnly} label="Needs review" />
          <PermissionGate perm="comment.internal"><Button variant="primary" icon="plus" onClick={() => setOpenId(kbActions.create({}))}>New article</Button></PermissionGate></>}
        toolbar={<><Tabs label="Status" value={tab} onChange={setTab} tabs={[{ id: 'all', label: 'All', count: articles.length }, ...STATUSES.map((s) => ({ id: s, label: s[0].toUpperCase() + s.slice(1), count: count(s) }))]} />
          <Input aria-label="Search articles" placeholder="Search articles" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select aria-label="Audience" value={aud} onChange={setAud} options={[{ id: 'all', label: 'All audiences' }, ...AUDIENCES.map((a) => ({ id: a, label: a }))]} /></>}>
        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 16, minHeight: 360 }}>
          <TreeView label="Categories" nodes={[{ id: '', title: 'All categories', icon: 'folder' }, ...categories]}
            selectedId={cat} onSelect={setCat} readOnly />
          <DataTable label="Articles" rows={rows} columns={columns(categories)} sort={sort} onSort={setSort} onRowOpen={(r) => setOpenId(r.id)}
            empty={<EmptyState icon="book" title="No articles" description="Adjust filters or create an article." />} />
        </div>
      </ListPage>
    </EntitlementLock>
  );
}

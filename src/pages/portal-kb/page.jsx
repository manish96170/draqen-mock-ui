import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { ListPage } from '../../templates/index.js';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Skeleton } from '../../ui-kit/Skeleton/index.jsx';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { useKnowledge, visibleTo } from '../../store/knowledge.js';
import { searchArticles } from '../../store/kbMeta.js';
import { useT } from '../../i18n/index.jsx';
import { ArticleList } from './ArticleList.jsx';
import { ArticleView } from './ArticleView.jsx';

export default function PortalKbPage() {
  const t = useT();
  const { articles, categories } = useKnowledge();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const customer = useSelector(sel.customers.selectAll).find((c) => c.id === persona.customerId);
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);
  const [cat, setCat] = useState(null);
  const lang = t.lang;
  const visible = useMemo(() => articles.filter((a) => visibleTo(a, { kind: persona.kind, tier: customer?.tier })), [articles, persona.kind, customer?.tier]);
  const inLang = useMemo(() => visible.filter((a) => a.lang === lang || (a.lang === 'en' && !visible.some((x) => x.group === a.group && x.lang === lang))), [visible, lang]);
  const open = inLang.find((a) => a.id === openId);
  if (open) return <ArticleView a={open} siblings={visible.filter((x) => x.group === open.group)} onBack={() => setOpenId(null)} onOpen={setOpenId} />;
  const results = searchArticles(inLang, q).filter((a) => !cat || a.category === cat);
  const popular = inLang.toSorted((a, b) => b.views - a.views).slice(0, 4);
  const recent = inLang.toSorted((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)).slice(0, 4);
  const cats = categories.filter((c) => inLang.some((a) => a.category === c.id));
  return (
    <ListPage title={t('nav.kb')} subtitle={`${inLang.length}`}
      toolbar={<><Input type="search" aria-label="Search the knowledge base" placeholder="Search for answers" value={q} onChange={(e) => setQ(e.target.value)} />
        {cats.map((c) => <Chip key={c.id} tone={cat === c.id ? 'accent' : 'neutral'} icon="folder" onClick={() => setCat(cat === c.id ? null : c.id)}>{c.title}</Chip>)}</>}>
      {!articles.length ? <Skeleton lines={4} /> : q || cat ? (
        results.length ? <ArticleList items={results} onOpen={setOpenId} /> : <EmptyState icon="search" title={`No results for "${q}"`} description="Try fewer words, or create a ticket." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <SectionCard title="Popular"><ArticleList items={popular} onOpen={setOpenId} /></SectionCard>
          <SectionCard title="Recently updated"><ArticleList items={recent} onOpen={setOpenId} /></SectionCard>
        </div>)}
    </ListPage>
  );
}

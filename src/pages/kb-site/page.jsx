import { useMemo, useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { SiteFrame, SeoPreview } from '../../ui-kit/SiteFrame/index.jsx';
import { Prose } from '../../ui-kit/Prose/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { useKnowledge } from '../../store/knowledge.js';
import { searchArticles } from '../../store/kbMeta.js';
import { useT } from '../../i18n/index.jsx';

export default function KbSitePage() {
  const t = useT();
  const { articles, categories } = useKnowledge();
  const [device, setDevice] = useState('desktop');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);
  const pub = useMemo(() => articles.filter((a) => a.audience === 'public' && a.status === 'published' && a.lang === 'en'), [articles]);
  const open = pub.find((a) => a.id === openId);
  const list = searchArticles(pub, q);
  const seo = open || list[0];
  return (
    <EntitlementLock feature="kb_public_site">
      <ListPage title="Public site preview" subtitle="Pre-rendered, no login, edge cached"
        actions={<Select aria-label="Device" value={device} onChange={setDevice} options={[{ id: 'desktop', label: 'Desktop' }, { id: 'tablet', label: 'Tablet' }, { id: 'mobile', label: 'Mobile' }]} />}
        banner={<Banner tone="info">Only published articles with the Public audience appear here. Custom domain and sitemap are set in Admin.</Banner>}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: 16, alignItems: 'start' }}>
          <SiteFrame device={device} url={`https://help.acme.test/${open ? open.slug : ''}`} brand={`${t('nav.kb')} · Acme`}
            nav={<><a href="#/kb/site">Home</a><a href="#/portal/new">Contact us</a></>} footer="© Acme Robotics · Sitemap · Privacy"
            search={<Input type="search" aria-label="Search the public site" placeholder="Search articles" value={q} onChange={(e) => { setQ(e.target.value); setOpenId(null); }} />}>
            {open ? <><Button variant="ghost" icon="chevronLeft" onClick={() => setOpenId(null)}>All articles</Button><h2>{open.title}</h2><Prose html={open.body} /></>
              : list.length ? <ul style={{ listStyle: 'none', display: 'grid', gap: 8 }}>{list.map((a) => (
                <li key={a.id}><Button variant="ghost" block onClick={() => setOpenId(a.id)}>{a.title} <small>{categories.find((c) => c.id === a.category)?.title}</small></Button></li>))}</ul>
                : <EmptyState icon="search" title="No matching articles" description="This search is logged for gap analysis." />}
          </SiteFrame>
          <SectionCard title="SEO preview" description={seo ? seo.slug : ''}>
            {seo ? <SeoPreview title={seo.seoTitle || `${seo.title} | Acme Help`} url={`help.acme.test › ${seo.slug}`} description={seo.seoDescription || seo.summary} /> : 'Nothing to preview'}
          </SectionCard>
        </div>
      </ListPage>
    </EntitlementLock>
  );
}

import { useMemo, useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { DocTree } from '../../ui-kit/DocTree/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { CATALOG, TABS, groupDocs } from '../../docsrc/catalog.js';
import { useRouter } from '../../router/index.jsx';

const TAB_LIST = [{ id: 'diagrams', label: 'Diagrams' }, { id: 'specs', label: 'Specs' }];

export default function DiagramsPage() {
  const { query } = useRouter();
  const [tab, setTab] = useState(query.tab === 'specs' ? 'specs' : 'diagrams');
  const [q, setQ] = useState('');
  const groups = useMemo(() => Object.fromEntries(TAB_LIST.map((t) => [t.id, groupDocs(CATALOG.filter((d) => TABS[t.id].includes(d.section)))])), []);
  const tabs = TAB_LIST.map((t) => ({ ...t, count: groups[t.id].reduce((n, g) => n + g.items.length, 0) }));
  return (
    <ListPage title="Design docs" subtitle="Architecture, flows and jobs diagrams plus specs, read straight from ../docs"
      banner={<Banner tone="info">Diagrams are Mermaid: drag to pan, ctrl+wheel or + / - to zoom, 0 to fit. The component catalogue opens at <a href="/catalog/" target="_blank" rel="noreferrer">/catalog/</a>.</Banner>}
      toolbar={<Tabs tabs={tabs} value={tab} onChange={(t) => { setTab(t); setQ(''); }} label="Design docs" />}>
      {TAB_LIST.map((t) => (
        <TabPanel key={t.id} id={t.id} value={tab}>
          <DocTree label={t.label} groups={groups[t.id].map((g) => ({ ...g, items: g.items.map((d) => ({ id: d.id, title: d.title, hint: d.rel })) }))}
            query={q} onQuery={setQ} href={(d) => `#/diagram/${d.id}`} />
        </TabPanel>
      ))}
    </ListPage>
  );
}

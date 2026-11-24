import { ListPage } from '../../templates/index.js';
import { SimpleTable } from '../../ui-kit/SimpleTable/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export const settings = { group: 'Features', label: 'Document templates', order: 50, perm: 'admin.settings' };

export default function AdminDocTemplatesPage() {
  const rows = SEEDS.knowledge.docTemplates.map((d) => ({ id: d.id, title: d.title, headings: (d.html.match(/<h2>(.*?)<\/h2>/g) || []).map((h) => h.replace(/<\/?h2>/g, '')).join(', ') }));
  return (
    <ListPage title="Document templates" subtitle={<span className="dq-tabular">{rows.length}</span>} banner={<Banner tone="info">A document template is prefilled content. Applying one copies it into a new document.</Banner>}>
      <SimpleTable label="Document templates" rows={rows} columns={[{ id: 'title', header: 'Template' }, { id: 'headings', header: 'Sections' }]} />
    </ListPage>
  );
}

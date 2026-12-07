import { useState } from 'react';
import { useSelector } from 'react-redux';
import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { Tabs, TabPanel } from '../../ui-kit/Tabs/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { ShareDialog } from '../../ui-kit/ShareDialog/index.jsx';
import { useShareTargets } from '../../store/useShareTargets.js';
import { VersionList } from '../../ui-kit/VersionList/index.jsx';
import { useVD } from '../../store/viewsDashboards.js';
import { useViewFields } from '../../store/useViewFields.js';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { useT } from '../../i18n/index.jsx';
import { FilterPane } from './FilterPane.jsx';
import { DisplayOptions } from './DisplayOptions.jsx';
import { ViewResults } from './ViewResults.jsx';
import { ViewActions } from './ViewActions.jsx';
import { ViewMenu } from './ViewMenu.jsx';
import { useViewDraft } from './useViewDraft.js';
import { useViewScope } from './useViewScope.js';

export default function ViewDetailPage({ params }) {
  const t = useT();
  const vd = useVD();
  const view = vd.views.find((v) => v.id === params.id);
  const { fields, names } = useViewFields();
  const persona = personaById(useSelector((s) => s.settings.persona));
  const me = useSelector(sel.members.selectAll).find((m) => m.id === persona.memberId);
  const draft = useViewDraft(view, fields, vd.commitView, persona.label);
  const { scope, multiTeam } = useViewScope(draft.d.filter, draft.d.display || {});
  const targets = useShareTargets();
  const [mode, setMode] = useState('builder');
  const [tab, setTab] = useState('results');
  const [share, setShare] = useState(false);
  if (!view) return <EmptyState icon="warning" title="View not found" />;
  const canEdit = persona.id === 'admin' || view.ownerId === me?.id || view.grants.some((g) => g.right === 'edit' && (g.type === 'workspace' || me?.teamIds.includes(g.targetId)));
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: t('nav.views'), href: '#/views' }, { label: view.name }]} />}
      title={<Input variant="title" aria-label="View name" value={draft.d.name} readOnly={!canEdit} onChange={(e) => draft.patch({ name: e.target.value })} />}
      actions={<><ViewActions view={view} canEdit={canEdit} draft={draft} onShare={() => setShare(true)} onSave={vd.saveView} /><ViewMenu view={view} canEdit={canEdit} filter={draft.d.filter} onSave={vd.saveView} onRemove={vd.removeView} onEdit={() => document.querySelector('[aria-label="View name"]')?.focus()} /></>}
      meta={<span>{view.scope} view · {view.entity}{!canEdit && ' · read-only'}</span>}
      tabs={<Tabs label="View sections" value={tab} onChange={setTab} tabs={[{ id: 'results', label: 'Results' }, { id: 'display', label: 'Display' }, { id: 'versions', label: 'Versions', count: view.versions.length }]} />}>
      <TabPanel id="results" value={tab}>
        <div style={{ display: 'grid', gap: 12 }}>
          {canEdit ? <FilterPane mode={mode} onMode={setMode} fields={fields} filter={draft.d.filter} query={draft.d.query} history={view.versions.map((v) => v.snapshot?.query).filter(Boolean).slice(0, 2)} onChange={draft.patch} /> : null}
          <ViewResults filter={draft.d.filter} display={draft.d.display} names={names} entity={view.entity} scope={scope} multiTeam={multiTeam} />
        </div>
      </TabPanel>
      <TabPanel id="display" value={tab}><DisplayOptions display={draft.d.display} multiTeam={multiTeam} readOnly={!canEdit} onChange={(display) => draft.patch({ display })} /></TabPanel>
      <TabPanel id="versions" value={tab}><VersionList versions={view.versions} canRestore={canEdit} onRestore={draft.restore} /></TabPanel>
      <ShareDialog open={share} onClose={() => setShare(false)} item={view} targets={targets} readOnly={!canEdit} onSave={(p) => vd.saveView({ id: view.id, ...p })} title="Share view" />
    </DetailPage>
  );
}

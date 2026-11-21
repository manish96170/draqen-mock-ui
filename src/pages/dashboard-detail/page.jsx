import { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import { DashboardPage } from '../../templates/index.js';
import { RefreshIndicator } from '../../ui-kit/RefreshIndicator/index.jsx';
import { ShareDialog } from '../../ui-kit/ShareDialog/index.jsx';
import { TvFrame } from '../../ui-kit/TvFrame/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { useVD } from '../../store/viewsDashboards.js';
import { useViewFields } from '../../store/useViewFields.js';
import { useShareTargets } from '../../store/useShareTargets.js';
import { sel } from '../../store/selectors.js';
import { personaById } from '../../personas/index.js';
import { useNavigate } from '../../router/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { GlobalFilters } from './GlobalFilters.jsx';
import { DashboardCanvas } from './DashboardCanvas.jsx';
import { DashboardActions } from './DashboardActions.jsx';
import { TvDashboard } from './TvDashboard.jsx';
import { WidgetGallery } from './WidgetGallery.jsx';
import { WidgetConfig } from './WidgetConfig.jsx';
import { ScheduleForm } from './ScheduleForm.jsx';
import { useDashboardData } from './useDashboardData.js';
import { useDrill } from './useDrill.js';

export default function DashboardDetailPage({ params, query }) {
  const nav = useNavigate();
  const { can } = useCapabilities();
  const vd = useVD();
  const dash = vd.dashboards.find((d) => d.id === params.id);
  const { fields, refs } = useViewFields();
  const targets = useShareTargets();
  const customers = useSelector(sel.customers.selectAll);
  const persona = personaById(useSelector((s) => s.settings.persona));
  const [global, setGlobal] = useState({});
  const [ui, setUi] = useState({ edit: false, gallery: false, config: null, share: false, tv: query.tv === '1', interval: 30, at: Date.now() });
  const patch = (p) => setUi((u) => ({ ...u, ...p }));
  const widgets = dash?.widgets || [];
  const { results, evalOne } = useDashboardData(widgets, global, ui.at);
  const drill = useDrill(vd.saveView, nav, persona);
  const save = (p) => vd.saveDashboard({ id: dash.id, ...p });
  const refresh = useCallback(() => patch({ at: Date.now() }), []);
  if (!dash) return <EmptyState icon="warning" title="Dashboard not found" />;
  const canEdit = !dash.builtIn && (persona.id === 'admin' || dash.ownerId === persona.memberId) && can('dashboards.view');
  const canvas = <DashboardCanvas widgets={widgets} results={results} editable={ui.edit && canEdit} onLayout={(w) => save({ widgets: w })} onDrill={drill}
    onConfig={(w) => patch({ config: w })} onRemove={(id) => save({ widgets: widgets.filter((w) => w.id !== id) })} />;
  if (ui.tv) return <TvFrame onExit={() => patch({ tv: false })} pages={vd.dashboards.filter((d) => d.id === dash.id || d.favorite).map((d) => ({ id: d.id, title: d.name, node: <TvDashboard dash={d} global={global} /> }))} />;
  return (
    <EntitlementLock feature="dashboards" plan="Pro">
      <DashboardPage title={dash.name} filters={<GlobalFilters value={global} onChange={setGlobal} refs={refs} customers={customers} />}
        toolbar={<RefreshIndicator interval={ui.interval} onInterval={(interval) => patch({ interval })} onRefresh={refresh} updatedAt={ui.at} />}
        actions={<DashboardActions dash={dash} ui={ui} patch={patch} canEdit={canEdit} onSave={save} onClone={() => nav(`/dashboard/${vd.cloneDashboard(dash, persona.memberId)}`)} />}>
        {canvas}
      </DashboardPage>
      <WidgetGallery open={ui.gallery} onClose={() => patch({ gallery: false })} count={widgets.length}
        onAdd={(type) => { const m = SEEDS.viewsDashboards.WIDGET_META[type]; save({ widgets: [...widgets, { id: `w${Date.now()}`, type, title: m.label, x: 0, y: 99, w: m.w, h: m.h, config: { groupBy: 'status', metric: 'count', dateRange: '30d', compare: 'none', chart: 'bar', filter: [] } }] }); }} />
      {ui.config && <WidgetConfig widget={ui.config} fields={fields} evaluate={evalOne} onClose={() => patch({ config: null })} onSave={(w) => { save({ widgets: widgets.map((x) => (x.id === w.id ? w : x)) }); patch({ config: null }); }} />}
      <ShareDialog open={ui.share} onClose={() => patch({ share: false })} item={dash} targets={targets} readOnly={!canEdit} onSave={save} title="Share dashboard"
        extra={<ScheduleForm schedules={dash.schedules || []} onChange={(schedules) => save({ schedules })} />} />
    </EntitlementLock>
  );
}

import { WidgetGrid } from '../../ui-kit/WidgetGrid/index.jsx';
import { DashboardWidget } from '../../ui-kit/DashboardWidget/index.jsx';
import { EntitlementLock } from '../../ui-kit/EntitlementLock/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { WidgetBody } from './WidgetBody.jsx';
import { useT } from '../../i18n/index.jsx';

const { WIDGET_META } = SEEDS.viewsDashboards;

/** Grid of widgets; editing shows configure/remove actions and drag/resize handles. */
export function DashboardCanvas({ widgets, results, editable, guest, onLayout, onConfig, onRemove, onDrill }) {
  const t = useT();
  const items = widgets.map((w) => {
    const r = results[w.id] || {};
    const hidden = guest ? 0 : r.hidden || 0;
    const label = `${hidden} restricted ${t.term('issue', hidden !== 1).toLowerCase()} you cannot see`;
    const actions = editable && <><IconButton icon="settings" size="sm" label={`Configure ${w.title}`} onClick={() => onConfig(w)} /><IconButton icon="trash" size="sm" label={`Remove ${w.title}`} onClick={() => onRemove(w.id)} /></>;
    return { id: w.id, x: w.x, y: w.y, w: w.w, h: w.h, node: (
      <DashboardWidget title={w.title} type={w.type} actions={actions} hiddenCount={hidden} hiddenLabel={label}>
        <EntitlementLock feature={WIDGET_META[w.type].feature}><WidgetBody widget={w} result={r} onDrill={(leaves) => onDrill(w, leaves)} /></EntitlementLock>
      </DashboardWidget>) };
  });
  const layout = (next) => onLayout(widgets.map((w) => { const n = next.find((x) => x.id === w.id); return { ...w, x: n.x, y: n.y, w: n.w, h: n.h }; }));
  return <WidgetGrid items={items} editable={editable} onLayout={layout} />;
}

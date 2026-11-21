import { Drawer } from '../../ui-kit/Drawer/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { useCapabilities } from '../../ui-kit/_core/layers.jsx';
import { SEEDS } from '../../data/seeds/index.js';

const { WIDGET_TYPES, WIDGET_META } = SEEDS.viewsDashboards;
const BLURB = { kpi: 'One big number with comparison', distribution: 'Group open work by a field', trend: 'Created per week', burndown: 'Remaining work over time / velocity', flow: 'Cycle time and throughput',
  sla: 'Within / at risk / breached', filter_list: 'Top items of a saved filter', customer: 'Work by customer', time: 'Logged time per person or week' };
const ICON = { kpi: 'flag', distribution: 'chart', trend: 'chart', burndown: 'chart', flow: 'bolt', sla: 'clock', filter_list: 'list', customer: 'building', time: 'clock' };

/** Add-widget panel: all nine widget types; plan-gated types show the required plan. */
export function WidgetGallery({ open, onClose, onAdd, count }) {
  const { entitled, planFor } = useCapabilities();
  const full = count >= 30;
  return (
    <Drawer open={open} onClose={onClose} title="Add widget" width={440}>
      <div style={{ display: 'grid', gap: 12 }} role="list">
        {full && <Chip tone="warning">Maximum 30 widgets per dashboard</Chip>}
        {WIDGET_TYPES.map((type) => {
          const m = WIDGET_META[type]; const locked = m.feature && !entitled(m.feature);
          return (
            <div key={type} role="listitem">
              <SectionCard title={m.label} description={BLURB[type]} actions={locked ? <Chip tone="warning" icon="lock">{planFor(m.feature)}</Chip> : <Icon name={ICON[type]} />}
                footer={<Button size="sm" variant="primary" disabled={locked || full} onClick={() => { onAdd(type); onClose(); }}>Add {m.label}</Button>}><span /></SectionCard>
            </div>
          );
        })}
      </div>
    </Drawer>
  );
}

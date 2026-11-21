import { useState } from 'react';
import { Dialog } from '../../ui-kit/Dialog/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { DashboardWidget } from '../../ui-kit/DashboardWidget/index.jsx';
import { WidgetBody } from './WidgetBody.jsx';

const o = (...a) => a.map((x) => ({ id: x, label: x }));

/** Widget config: filter AST, group by, metric, date range, comparison, chart type, with live preview. */
export function WidgetConfig({ widget, fields, evaluate, onSave, onClose }) {
  const [w, setW] = useState(widget);
  const set = (p) => setW((x) => ({ ...x, ...p }));
  const cfg = (p) => set({ config: { ...w.config, ...p } });
  const field = (label, key, opts) => <FormField label={label}><Select options={opts} value={w.config[key]} onChange={(v) => cfg({ [key]: v })} /></FormField>;
  return (
    <Dialog open onClose={onClose} title="Configure widget" size="lg" footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={() => onSave(w)}>Save widget</Button></>}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 16 }}>
        <div style={{ display: 'grid', gap: 10 }}>
          <FormField label="Title"><Input value={w.title} onChange={(e) => set({ title: e.target.value })} /></FormField>
          {field('Group by', 'groupBy', o('status', 'assignee', 'priority', 'team', 'project', 'type', 'customer'))}
          {field('Metric', 'metric', o('count', 'estimate', 'age'))}
          {field('Date range', 'dateRange', o('7d', '30d', '90d'))}
          {field('Comparison period', 'compare', o('none', 'prev'))}
          {field('Chart type', 'chart', o('bar', 'line', 'area', 'donut', 'kpi'))}
          <FilterBuilder fields={fields} value={w.config.filter} onChange={(filter) => cfg({ filter })} addLabel="Widget filter" />
        </div>
        <DashboardWidget title={w.title} type={w.type}><WidgetBody widget={w} result={evaluate(w)} onDrill={() => {}} /></DashboardWidget>
      </div>
    </Dialog>
  );
}

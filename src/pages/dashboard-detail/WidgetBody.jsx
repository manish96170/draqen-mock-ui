import { Chart, Kpi } from '../../ui-kit/Chart/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useNavigate } from '../../router/index.jsx';

const DEFAULT = { distribution: 'donut', trend: 'area', burndown: 'line', flow: 'bar', sla: 'donut', customer: 'bar', time: 'bar' };

/** Renders one evaluated widget; `onDrill(leaves)` opens the underlying filtered list. */
export function WidgetBody({ widget, result, onDrill }) {
  const nav = useNavigate();
  const { type, config: c } = widget;
  if (type === 'kpi') return <Kpi value={result.value} label={c.dateRange} delta={result.delta} onClick={() => onDrill(result.leaves)} />;
  if (type === 'filter_list') {
    const cols = [{ id: 'key', header: 'Key', width: 80, render: (i) => i.key }, { id: 'title', header: 'Title', width: 240, render: (i) => i.title }];
    return <div style={{ height: 6 * 28 + 34 }}><DataTable label={widget.title} rowHeight={28} columns={cols} rows={result.rows} onRowOpen={(i) => nav(`/issue/${i.key}`)} empty={<EmptyState icon="inbox" title="Nothing here" />} /></div>;
  }
  const chart = c.chart === 'kpi' ? DEFAULT[type] : c.chart || DEFAULT[type];
  const noDrill = ['trend', 'burndown', 'flow', 'time'].includes(type);
  return <Chart type={chart} data={result.data || []} label={widget.title} onSelect={noDrill ? () => onDrill(c.filter || []) : (d) => onDrill([...(c.filter || []), ...d.leaves])} />;
}

import { useMemo } from 'react';
import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { QueryEditor, parseQuery, printQuery } from '../../ui-kit/QueryEditor/index.jsx';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';

const EXAMPLES = ['priority:urgent,high -status-category:completed', 'assignee:unassigned team:engineering', 'label:bug type:bug'];

/** Visual builder and text query editor over the same filter leaves. */
export function FilterPane({ mode, onMode, fields, filter, query, onChange, history }) {
  const errors = useMemo(() => parseQuery(query, fields).errors, [query, fields]);
  const tabs = [{ id: 'builder', label: 'Builder' }, { id: 'query', label: 'Query' }];
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <Tabs label="Filter mode" tabs={tabs} value={mode} onChange={(m) => { if (m === 'query') onChange({ filter, query: printQuery(filter, fields) }); onMode(m); }} />
      {mode === 'builder'
        ? <FilterBuilder fields={fields} value={filter} onChange={(f) => onChange({ filter: f, query: printQuery(f, fields) })} />
        : <QueryEditor value={query} fields={fields} errors={errors} examples={EXAMPLES} history={history}
          onChange={(q) => { const r = parseQuery(q, fields); onChange({ query: q, filter: r.errors.length ? filter : r.leaves }); }} />}
    </div>
  );
}

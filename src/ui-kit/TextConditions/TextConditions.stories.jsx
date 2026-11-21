import { useState } from 'react';
import { TextConditions } from './index.jsx';

const FIELDS = [{ id: 'title', label: 'Title' }, { id: 'description', label: 'Description' }];
export const All = () => {
  const [v, s] = useState({ match: 'all', rows: [{ id: 'a', field: 'title', op: 'contains', text: 'refund' }, { id: 'b', field: 'description', op: 'contains', text: 'chargeback' }] });
  return <div style={{ width: 640 }}><TextConditions value={v} onChange={s} fields={FIELDS} /></div>;
};
export const AnyEmpty = () => { const [v, s] = useState({ match: 'any', rows: [] }); return <TextConditions value={v} onChange={s} fields={FIELDS} />; };

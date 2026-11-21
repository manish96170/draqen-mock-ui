import { useState } from 'react';
import { QueryEditor, parseQuery } from './index.jsx';

const fields = [{ id: 'status', label: 'Status', options: [{ id: 's1', label: 'Todo' }, { id: 's2', label: 'In Progress' }] }, { id: 'assignee', label: 'Assignee', options: [{ id: 'm1', label: 'Ada' }] }];
const Demo = ({ init }) => { const [v, s] = useState(init); return <QueryEditor value={v} onChange={s} fields={fields} errors={parseQuery(v, fields).errors} examples={['status:todo assignee:ada']} history={['-status:todo']} />; };
export const Empty = () => <Demo init="" />;
export const Valid = () => <Demo init="status:todo,in-progress -assignee:ada" />;
export const WithErrors = () => <Demo init="statu:todo status:nope bare" />;

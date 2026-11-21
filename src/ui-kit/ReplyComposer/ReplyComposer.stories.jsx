import { ReplyComposer } from './index.jsx';

const canned = [{ id: 'c1', title: 'Greeting', shortcut: 'hi', body: 'Hi {{customer.name}}, thanks for reaching out.' }, { id: 'c2', title: 'Need logs', shortcut: 'logs', body: 'Could you share the logs?' }];
const macros = [{ id: 'm1', name: 'Close as duplicate' }, { id: 'm2', name: 'Escalate to engineering' }];
const sendOptions = [{ id: 'pending', label: 'Send & set Pending', status: 'pending', shortcut: 'Mod+Alt+Enter' }, { id: 'resolve', label: 'Send & Resolve', status: 'resolved', shortcut: 'Mod+Shift+Enter' }];
const props = { canned, macros, sendOptions, mergeContext: { 'customer.name': 'Globex' }, fromLine: 'Acme Support <support@acme.test>', onSend: () => {}, translate: (t) => `[es] ${t}` };
export const Default = () => <ReplyComposer {...props} />;
export const StaffWithoutInternal = () => <ReplyComposer {...props} canInternal={false} />;
export const NoTranslate = () => <ReplyComposer {...props} translate={undefined} sendOptions={[]} />;

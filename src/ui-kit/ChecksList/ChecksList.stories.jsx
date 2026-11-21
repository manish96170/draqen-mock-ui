import { ChecksList } from './index.jsx';

const checks = [{ id: 1, name: 'lint', state: 'passed' }, { id: 2, name: 'unit', state: 'failed' }, { id: 3, name: 'e2e', state: 'running' }];
export const List = () => <ChecksList checks={checks} />;
export const Compact = () => <ChecksList checks={checks} compact />;

import { StateFlow } from './index.jsx';

const S = [{ id: 'trial', label: 'Trial', detail: '30 days' }, { id: 'grace', label: 'Grace', detail: '30 days' }, { id: 'banned', label: 'Banned', detail: 'read-only exceptions' }];
export const Trial = () => <StateFlow label="Licence" states={S} current="trial" />;
export const Grace = () => <StateFlow label="Licence" states={S} current="grace" />;
export const Banned = () => <StateFlow label="Licence" states={S} current="banned" />;

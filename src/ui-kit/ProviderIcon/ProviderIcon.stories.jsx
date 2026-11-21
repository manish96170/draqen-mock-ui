import { ProviderIcon } from './index.jsx';

export const All = () => <div style={{ display: 'flex', gap: 12 }}>{['gitlab', 'github', 'bitbucket'].map((p) => <ProviderIcon key={p} provider={p} size={24} title />)}</div>;

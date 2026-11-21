import { useState } from 'react';
import { ProviderLabels } from './index.jsx';

const available = ['bug', 'feature', 'perf', 'security', 'ux'];
export const Editable = () => { const [v, setV] = useState(['bug']); return <ProviderLabels labels={v} available={available} onChange={setV} />; };
export const Unsupported = () => <ProviderLabels labels={['tech-debt']} available={available} onChange={() => {}} unsupported="Bitbucket does not support labels on pull requests." />;

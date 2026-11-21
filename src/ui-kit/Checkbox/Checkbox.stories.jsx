import { Checkbox } from './index.jsx';

export const States = () => <div style={{ display: 'grid', gap: 8 }}><Checkbox label="Unchecked" /><Checkbox checked label="Checked" /><Checkbox indeterminate label="Indeterminate" /><Checkbox disabled label="Disabled" /></div>;

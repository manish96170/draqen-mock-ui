import { PrefRow } from './index.jsx';

const opts = [{ id: 'a', label: 'Option A' }, { id: 'b', label: 'Option B' }];
export const Inherited = () => <PrefRow label="Theme" value="a" options={opts} onChange={() => {}} from="Workspace default" />;
export const Overridden = () => <PrefRow label="Theme" value="b" options={opts} overridden onChange={() => {}} onReset={() => {}} />;
export const Locked = () => <PrefRow label="Number format" value="a" options={opts} locked from="Managed by admin" onChange={() => {}} />;
export const Switched = () => <PrefRow kind="switch" label="Reduce motion" value hint="Disables animations" onChange={() => {}} />;

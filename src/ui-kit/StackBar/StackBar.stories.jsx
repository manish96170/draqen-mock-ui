import { StackBar } from './index.jsx';

const items = [{ id: 'a', label: 'Stub the gateway', state: 'merged', href: '#a' }, { id: 'b', label: 'Rework retries', state: 'open', href: '#b' }, { id: 'c', label: 'Regenerate client', state: 'draft', href: '#c' }];
export const Native = () => <StackBar currentId="b" kind="native" items={items} />;
export const Inferred = () => <StackBar currentId="c" kind="inferred" baseIsDefault={false} items={items} />;
export const Plain = () => <StackBar currentId="b" items={items} />;

import { CapacityBar } from './index.jsx';

export const Under = () => <CapacityBar label="Grace" committed={5} capacity={10} />;
export const AtCapacity = () => <CapacityBar label="Grace" committed={10} capacity={10} />;
export const Over = () => <CapacityBar label="Grace" committed={14} capacity={10} />;
export const NoCapacity = () => <CapacityBar label="Unset" committed={3} capacity={0} />;

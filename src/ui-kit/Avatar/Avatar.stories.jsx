import { Avatar, AvatarStack } from './index.jsx';

const people = ['Ada Lovelace', 'Grace Hopper', 'Linus T', 'Margaret H', 'Alan Turing'].map((name, i) => ({ id: 'u' + i, name }));
export const Single = () => <div style={{ display: 'flex', gap: 8 }}><Avatar name="Ada Lovelace" size={16} /><Avatar name="Grace Hopper" size={24} /><Avatar size={32} /></div>;
export const Stack = () => <AvatarStack people={people} max={3} />;

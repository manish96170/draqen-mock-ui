import { BottomTabBar } from './index.jsx';

const items = [{ id: 'i', label: 'Inbox', icon: 'inbox', badge: 3 }, { id: 'm', label: 'My issues', icon: 'user', active: true }, { id: 's', label: 'Search', icon: 'search' }];
export const Default = () => <div style={{ containerType: 'inline-size', containerName: 'dq-app', width: 390 }}><BottomTabBar items={items} /></div>;

import { NotificationRow } from './index.jsx';

const box = { height: 52, width: 560 };
const Row = (p) => <div style={box}><NotificationRow id="n" actor="Maria Lopez" summary="Maria commented on ENG-12" issueKey="ENG-12" title="Fix checkout flow" time="2h" {...p} /></div>;
export const Unread = () => <Row unread />;
export const Read = () => <Row />;
export const Grouped = () => <Row unread count={4} onToggle={() => {}} />;
export const GroupedExpanded = () => <Row unread count={4} expanded onToggle={() => {}} />;
export const Snoozed = () => <Row snoozed="Tomorrow 9:00" />;
export const Active = () => <Row active unread />;
export const Child = () => <Row child summary="Status changed to In progress" />;

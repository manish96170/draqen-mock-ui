import { MiniRow } from './index.jsx';
import { Chip } from '../Chip/index.jsx';

export const Static = () => <div style={{ width: 420 }}><MiniRow kicker="ENG-12" title="Fix checkout flow" meta="3d" /></div>;
export const Clickable = () => <div style={{ width: 420 }}><MiniRow kicker="ENG-13" title="Clickable row" meta="today" trailing={<Chip tone="danger">Breached</Chip>} onClick={() => {}} /></div>;
export const Active = () => <div style={{ width: 420 }}><MiniRow title="Active row" active onClick={() => {}} /></div>;
export const LongTitle = () => <div style={{ width: 240 }}><MiniRow kicker="ENG-1" title="A very long title that has to truncate nicely inside the widget" meta="1d" /></div>;

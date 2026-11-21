import { TvFrame } from './index.jsx';

export const Single = () => <TvFrame pages={[{ id: 'a', title: 'Team health', node: <p>Widgets</p> }]} onExit={() => {}} />;
export const Rotating = () => <TvFrame seconds={5} pages={[{ id: 'a', title: 'Team health', node: <p>A</p> }, { id: 'b', title: 'SLA', node: <p>B</p> }]} onExit={() => {}} />;

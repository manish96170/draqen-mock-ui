import { SplitPane } from './index.jsx';

export const Default = () => <SplitPane side={<div>Preview</div>}><div>Main content</div></SplitPane>;
export const Wide = () => <SplitPane sideWidth={480} side={<div>Wide preview</div>}><div>Main</div></SplitPane>;

import { PeekPanel } from './index.jsx';

export const Basic = () => (
  <div style={{ display: 'flex', height: 300, border: '1px solid gray' }}>
    <div style={{ flex: 1, padding: 12 }}>List area</div>
    <PeekPanel title="ENG-12" onClose={() => {}} onOpenFull={() => {}}><div style={{ padding: 16 }}>Peek content</div></PeekPanel>
  </div>
);

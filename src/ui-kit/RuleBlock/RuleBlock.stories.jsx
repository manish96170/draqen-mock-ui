import { RuleBlock } from './index.jsx';

export const AllKinds = () => (
  <div style={{ display: 'grid', gap: 8, width: 420 }}>
    {['when', 'if', 'then', 'else', 'delay'].map((k) => <RuleBlock key={k} kind={k} title={`Block ${k}`}>Content for {k}</RuleBlock>)}
  </div>
);

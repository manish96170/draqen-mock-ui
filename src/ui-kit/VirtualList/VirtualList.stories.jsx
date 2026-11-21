import { useState } from 'react';
import { VirtualList } from './index.jsx';

export const TenThousandRows = () => {
  const [a, setA] = useState(0);
  return (
    <div style={{ height: 360, width: 420, border: '1px solid gray' }}>
      <VirtualList label="Rows" count={10000} rowHeight={32} activeIndex={a} onActiveChange={setA}
        renderRow={(i, on) => <div style={{ padding: '0 8px', lineHeight: '32px', background: on ? 'var(--dq-bg-selected)' : undefined }}>Row {i + 1}</div>} />
    </div>
  );
};

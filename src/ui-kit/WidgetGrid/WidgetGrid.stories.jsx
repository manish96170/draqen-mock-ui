import { useState } from 'react';
import { WidgetGrid } from './index.jsx';

const box = (t) => <div style={{ height: '100%', background: 'var(--dq-bg-surface)', border: '1px solid var(--dq-border-subtle)', padding: 8 }}>{t}</div>;
const init = [{ id: 'a', x: 0, y: 0, w: 6, h: 2, node: box('A') }, { id: 'b', x: 6, y: 0, w: 6, h: 2, node: box('B') }, { id: 'c', x: 0, y: 2, w: 12, h: 2, node: box('C') }];
export const ReadOnly = () => <WidgetGrid items={init} />;
export const Editable = () => { const [i, s] = useState(init); return <WidgetGrid editable items={i.map((x) => ({ ...x, node: init.find((y) => y.id === x.id).node }))} onLayout={s} />; };

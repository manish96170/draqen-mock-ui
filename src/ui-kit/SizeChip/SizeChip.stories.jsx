import { SizeChip, SizeCounts } from './index.jsx';

export const Sizes = () => <div style={{ display: 'grid', gap: 8 }}>{[[2, 1, 2, 1], [40, 5, 30, 5], [300, 60, 240, 40], [2900, 700, 2100, 540]].map((s, i) => <SizeChip key={i} size={{ add: s[0], del: s[1], implAdd: s[2], implDel: s[3] }} />)}</div>;
export const NoMarkWhenEqual = () => <SizeChip size={{ add: 21, del: 7, implAdd: 21, implDel: 7 }} />;
export const Counts = () => <SizeCounts size={{ add: 98, del: 27, implAdd: 28, implDel: 10 }} files={3} />;

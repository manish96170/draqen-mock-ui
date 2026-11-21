import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Icon } from '../../ui-kit/Icon/index.jsx';
import { ago } from '../../store/timeAgo.js';
import { STATUS_TONE, STATUS_ICON, AUDIENCE_ICON } from '../../store/kbMeta.js';

export const columns = (categories) => [
  { id: 'title', header: 'Title', width: 320, sortable: true },
  { id: 'status', header: 'Status', width: 120, sortable: true, render: (r) => <Chip tone={STATUS_TONE[r.status]} icon={STATUS_ICON[r.status]}>{r.status}</Chip> },
  { id: 'audience', header: 'Audience', width: 150, sortable: true, render: (r) => <Chip icon={AUDIENCE_ICON[r.audience]}>{r.audience}{r.tiers.length ? ` · ${r.tiers.join('/')}` : ''}</Chip> },
  { id: 'category', header: 'Category', width: 150, render: (r) => categories.find((c) => c.id === r.category)?.title },
  { id: 'lang', header: 'Lang', width: 60, render: (r) => <><Icon name="flag" size={12} /> {r.lang}</> },
  { id: 'views', header: 'Views', width: 70, sortable: true },
  { id: 'updatedAt', header: 'Updated', width: 80, sortable: true, render: (r) => ago(r.updatedAt) },
];

import { IconButton } from './index.jsx';

export const States = () => (
  <div style={{ display: 'flex', gap: 8 }}>
    <IconButton icon="settings" label="Settings" />
    <IconButton icon="filter" label="Filter" active />
    <IconButton icon="trash" label="Delete" disabled />
    <IconButton icon="more" label="More" size="sm" />
  </div>
);

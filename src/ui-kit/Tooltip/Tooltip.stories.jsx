import { Tooltip } from './index.jsx';
import { IconButton } from '../IconButton/index.jsx';

export const Basic = () => (
  <div style={{ padding: 40 }}>
    <Tooltip label="Create issue" shortcut="C"><IconButton icon="plus" label="Create issue" /></Tooltip>
  </div>
);

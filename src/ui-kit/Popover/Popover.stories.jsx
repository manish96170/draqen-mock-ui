import { Popover } from './index.jsx';
import { Button } from '../Button/index.jsx';

export const Basic = () => (
  <Popover label="Details" trigger={<Button>Open popover</Button>}>
    <div style={{ padding: 12, width: 240 }}>Popover content. Press Esc to close.</div>
  </Popover>
);
export const WithRenderProp = () => (
  <Popover trigger={<Button>Close from inside</Button>}>
    {({ close }) => <div style={{ padding: 12 }}><Button onClick={close}>Close</Button></div>}
  </Popover>
);

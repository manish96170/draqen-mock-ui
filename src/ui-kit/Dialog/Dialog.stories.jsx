import { useState } from 'react';
import { Dialog } from './index.jsx';
import { Button } from '../Button/index.jsx';

export const Basic = () => {
  const [o, s] = useState(false);
  return (
    <>
      <Button onClick={() => s(true)}>Open dialog</Button>
      <Dialog open={o} onClose={() => s(false)} title="Delete issue?" description="This can be undone for 10 seconds."
        footer={<><Button onClick={() => s(false)}>Cancel</Button><Button variant="danger" onClick={() => s(false)}>Delete</Button></>}>
        Body content with <a href="#x">a link</a>.
      </Dialog>
    </>
  );
};

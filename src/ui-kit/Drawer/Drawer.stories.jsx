import { useState } from 'react';
import { Drawer } from './index.jsx';
import { Button } from '../Button/index.jsx';

export const Basic = () => {
  const [o, s] = useState(false);
  return <><Button onClick={() => s(true)}>Open drawer</Button><Drawer open={o} onClose={() => s(false)} title="Filters">Drawer body</Drawer></>;
};

export const BottomSheet = () => {
  const [open, setOpen] = useState(true);
  return <><Button onClick={() => setOpen(true)}>Filters</Button><Drawer open={open} onClose={() => setOpen(false)} placement="bottom" title="Filters"><p>Phone filter sheet</p></Drawer></>;
};

import { useState } from 'react';
import { ActionChordMenu } from './index.jsx';
import { Button } from '../Button/index.jsx';

const items = (log) => [
  { key: 'i', label: 'Toggle internal / external', onSelect: () => log('internal') },
  { key: 't', label: 'Translate preview', onSelect: () => log('translate') },
  { key: 'r', label: 'Canned responses', hint: '/', onSelect: () => log('canned') },
  { key: 's', label: 'Send and set status', onSelect: () => log('status') },
];

export const Basic = () => {
  const [open, setOpen] = useState(true);
  const [last, setLast] = useState('');
  return (
    <div style={{ position: 'relative', paddingTop: 200 }}>
      <Button kbd="⌘;" onClick={() => setOpen(true)}>Composer actions</Button> <span>{last}</span>
      {open && <ActionChordMenu label="Composer actions" items={items(setLast)} onClose={() => setOpen(false)} />}
    </div>
  );
};

import { useState } from 'react';
import { Tabs, TabPanel } from './index.jsx';

export const Basic = () => {
  const [v, s] = useState('a');
  return (
    <>
      <Tabs label="Demo" value={v} onChange={s} tabs={[{ id: 'a', label: 'Activity', count: 4 }, { id: 'b', label: 'Sub-issues' }, { id: 'c', label: 'Links' }]} />
      <TabPanel id="a" value={v}>Activity panel</TabPanel><TabPanel id="b" value={v}>Sub-issues panel</TabPanel><TabPanel id="c" value={v}>Links</TabPanel>
    </>
  );
};

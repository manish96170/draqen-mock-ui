import { useState } from 'react';
import { ReviewDisplayMenu } from './index.jsx';

export const Default = () => {
  const [d, setD] = useState({ group: 'status', sub: 'repo', sort: 'updated', drafts: true, closed: false, snoozed: false, fields: { repo: true } });
  const [order, setOrder] = useState(['review', 'created']); const [t, setT] = useState({ list: true, badge: false });
  const label = { review: 'To review', created: 'Created' };
  return <ReviewDisplayMenu display={d} onDisplay={(p) => setD({ ...d, ...p })} tabs={order.map((id) => ({ id, label: label[id] }))} onTabs={setOrder} teamRequests={t} onTeamRequests={(p) => setT({ ...t, ...p })} />;
};

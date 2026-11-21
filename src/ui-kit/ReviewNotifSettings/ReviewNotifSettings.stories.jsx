import { useState } from 'react';
import { ReviewNotifSettings } from './index.jsx';

export const Default = () => { const [v, setV] = useState({ comments: 'exclude_bots', requests: true, teamRequests: true, checks: true }); return <ReviewNotifSettings values={v} onChange={(p) => setV({ ...v, ...p })} />; };
export const RequestsOff = () => <ReviewNotifSettings values={{ comments: 'all', requests: false, teamRequests: true, checks: false }} onChange={() => {}} />;

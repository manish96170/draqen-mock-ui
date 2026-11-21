import { useState } from 'react';
import { OpenByUrlDialog } from './index.jsx';
import { Button } from '../Button/index.jsx';

export const Default = () => { const [o, setO] = useState(true); return <><Button onClick={() => setO(true)}>Open by URL</Button><OpenByUrlDialog open={o} onClose={() => setO(false)} resolve={(p) => (p.number === 1 ? 'pr-1' : null)} onOpen={() => {}} examples={['https://github.com/acme/mobile/pull/1', 'https://gitlab.com/acme/sub/checkout/-/merge_requests/9']} /></>; };

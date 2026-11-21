import { StatusScreen } from './index.jsx';
import { Button } from '../Button/index.jsx';

export const Forbidden = () => <StatusScreen code="403" icon="lock" title="You do not have access" description="Ask an admin for access." actions={<Button variant="primary">Request access</Button>} />;
export const NotFound = () => <StatusScreen code="404" icon="search" title="Page not found" actions={<Button>Go home</Button>} />;
export const Banned = () => <StatusScreen tone="danger" icon="lock" title="This workspace is suspended" description="Contact support." meta="Reference: req_8f3a" />;

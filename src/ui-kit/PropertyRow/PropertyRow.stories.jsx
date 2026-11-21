import { PropertyRow } from './index.jsx';
import { Button } from '../Button/index.jsx';

export const Basic = () => <div style={{ width: 280 }}><PropertyRow label="Status"><Button variant="ghost">In progress</Button></PropertyRow><PropertyRow label="Assignee"><Button variant="ghost">Unassigned</Button></PropertyRow></div>;

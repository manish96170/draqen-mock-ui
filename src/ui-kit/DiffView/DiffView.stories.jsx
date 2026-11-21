import { DiffView } from './index.jsx';

export const Basic = () => <DiffView before={'name: Bug\nstatus: Todo\nowner: eng'} after={'name: Bug\nstatus: In progress\nowner: eng\ngate: resolution'} />;

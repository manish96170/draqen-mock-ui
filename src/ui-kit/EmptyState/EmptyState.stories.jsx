import { EmptyState } from './index.jsx';
import { Button } from '../Button/index.jsx';

export const WithAction = () => <EmptyState title="No issues match" description="Try removing a filter." action={<Button>Clear filters</Button>} />;

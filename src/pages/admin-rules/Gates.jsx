import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Link } from '../../router/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export function Gates() {
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Banner tone="info">Gates are edited per transition in the <Link to="/admin/workflows">workflow editor</Link>. This list is a summary. The message is shown in the prompt dialog.</Banner>
      <Stack dir="col" height="240px" align="stretch">
        <DataTable label="Gates" rows={SEEDS.automation.gates} rowHeight={40} columns={[
          { id: 'workflow', header: 'Workflow', width: 130 }, { id: 'transition', header: 'Transition', width: 260 },
          { id: 'type', header: 'Gate type', width: 150, render: (r) => <Chip>{r.type}</Chip> }, { id: 'message', header: 'User-facing message', width: 360 },
        ]} />
      </Stack>
    </Stack>
  );
}

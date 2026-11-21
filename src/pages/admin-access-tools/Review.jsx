import { useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { DataTable } from '../../ui-kit/DataTable/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { REVIEW_ROWS } from '../../data/seeds/access.js';

/** Access review report: periodic summary, CSV export, reviewer sign-off. */
export function Review() {
  const toast = useToast();
  const [signed, setSigned] = useState(false);
  const csv = () => { navigator.clipboard?.writeText(['section,count,detail', ...REVIEW_ROWS.map((r) => `"${r.section}",${r.count},"${r.detail}"`)].join('\n')); toast.push({ title: 'CSV copied to clipboard' }); };
  return (
    <SectionCard title="Access review report" description="Quarterly schedule. Generated Nov 18."
      actions={<><Button onClick={csv}>Export CSV</Button><Button variant="primary" disabled={signed} onClick={() => setSigned(true)}>Sign off</Button></>}>
      <Stack dir="col" align="stretch" gap="5">
        {signed && <Banner tone="success">Signed off by Ada Lovelace today. Recorded in the audit log.</Banner>}
        <Stack dir="col" align="stretch" height="260px">
          <DataTable label="Access review" rows={REVIEW_ROWS} rowHeight={40} columns={[
            { id: 'section', header: 'Section', width: 260 }, { id: 'count', header: 'Count', width: 80 }, { id: 'detail', header: 'Detail', width: 520 }]} />
        </Stack>
      </Stack>
    </SectionCard>
  );
}

import { useEffect, useState } from 'react';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { GuideStatus } from '../../ui-kit/GuideStatus/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';

/** AI guide (mock text) with the generation states of F29 3.3. Only reachable when reviews.mode is full_ai; consent comes from the repository's AI setting. */
export function GuideTab({ pr, repo, guide, rv, onOpenFile }) {
  const [busy, setBusy] = useState(false);
  const g = pr.guide;
  const status = !repo?.aiAllowed ? 'consent' : busy ? 'running' : g.status;
  useEffect(() => { if (!busy) return undefined; const t = setTimeout(() => { setBusy(false); rv.setGuide(pr.id, { status: 'ready', at: new Date().toISOString(), fresh: true }); }, 1200); return () => clearTimeout(t); }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps
  const sections = guide.map((s) => (
    <SectionCard key={s.id} title={s.title} actions={<Chip icon="sparkle">{s.confidence} confidence</Chip>}>
      <p>{s.body}</p>
      <Stack gap="3" wrap>{s.files.map((f) => <Chip key={f} icon="code" onClick={() => onOpenFile(f)}>{f}</Chip>)}</Stack>
    </SectionCard>
  ));
  return (
    <Stack dir="col" gap="5" align="stretch">
      <GuideStatus status={status} model={g.model} at={g.at} sha={pr.sha} canGenerate={rv.can.write} cooldown={!!g.fresh} onGenerate={() => setBusy(true)}>{sections}</GuideStatus>
    </Stack>
  );
}

import { RichTextEditor } from '../../ui-kit/RichTextEditor/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';

export const REVIEW_TEMPLATE = '<h3>What shipped</h3><ul><li></li></ul><h3>Carried over</h3><ul><li></li></ul><h3>Learnings</h3><p></p>';

/** Per-cycle review note (template, editable, shareable link). */
export function ReviewNotes({ cycles, edit, onSave }) {
  const toast = useToast();
  const past = cycles.filter((c) => c.state === 'past').sort((a, b) => b.number - a.number);
  if (!past.length) return <EmptyState icon="book" title="No review notes yet" description="Notes are posted when a cycle completes." />;
  return (
    <Stack dir="col" gap="5" align="stretch">
      {past.map((c) => (
        <SectionCard key={c.id} title={`${c.name} review`} description={`${c.startsAt} → ${c.endsAt}`}
          actions={<Stack gap="3">{!c.review && <Chip tone="warning" icon="warning">Empty</Chip>}<Button size="sm" icon="link" onClick={() => { navigator.clipboard?.writeText(`${location.origin}${location.pathname}#/review/${c.id}`); toast.push({ title: 'Review link copied' }); }}>Share</Button></Stack>}>
          <RichTextEditor value={c.review || REVIEW_TEMPLATE} minHeight={80} label={`${c.name} review note`} readOnly={!edit} onChange={(h) => edit && onSave(c.id, h)} />
        </SectionCard>
      ))}
    </Stack>
  );
}

import { DetailPage } from '../../templates/index.js';
import { Breadcrumbs } from '../../ui-kit/Breadcrumbs/index.jsx';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { ProgressBar } from '../../ui-kit/ProgressBar/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { StatusIcon } from '../../ui-kit/StatusIcon/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { PermissionGate } from '../../ui-kit/PermissionGate/index.jsx';
import { NotesGenerator } from './NotesGenerator.jsx';
import { useT } from '../../i18n/index.jsx';

const STATES = ['planned', 'in_progress', 'released', 'archived'].map((id) => ({ id, label: id.replace('_', ' ') }));

/** Release page: scope, unresolved issues with "move to next release", affected issues and the notes generator. */
export function ReleasePage({ rel, next, fixed, affects, refs, edit, act, onBack }) {
  const t = useT();
  const open = fixed.filter((i) => i.statusCategory !== 'completed' && i.statusCategory !== 'canceled');
  const pct = fixed.length ? Math.round(((fixed.length - open.length) / fixed.length) * 100) : 0;
  const st = (i) => refs.allStatuses.find((s) => s.id === i.statusId);
  const move = (ids) => { act.patch('releases', rel.id, { moved: [...rel.moved, ...ids] }); if (next) act.patch('releases', next.id, (n) => ({ extra: [...(n.extra || []), ...ids] })); };
  const row = (i, trailing) => <MiniRow key={i.id} leading={<StatusIcon category={st(i)?.category} color={st(i)?.color} />} kicker={i.key} title={i.title} trailing={trailing} />;
  return (
    <DetailPage crumbs={<Breadcrumbs items={[{ label: t.term('version', true), onClick: onBack }, { label: rel.name }]} />} title={rel.name}
      meta={<><Chip>{rel.date}</Chip><span>{fixed.length - open.length}/{fixed.length} {t.term('issue', true).toLowerCase()} resolved</span></>}
      actions={<Select aria-label="Release state" disabled={!edit} value={rel.state} onChange={(v) => act.patch('releases', rel.id, { state: v })} options={STATES} />}>
      <Stack dir="col" gap="5" align="stretch">
        <ProgressBar value={pct} label="Release progress" tone={pct === 100 ? 'success' : 'accent'} />
        <SectionCard title={`Unresolved (${open.length})`} actions={<PermissionGate perm="planning.edit"><Button size="sm" disabled={!open.length || !next} onClick={() => move(open.map((i) => i.id))}>{`Move all to ${next?.name || 'next release'}`}</Button></PermissionGate>}>
          {open.length ? open.slice(0, 10).map((i) => row(i, <PermissionGate perm="planning.edit"><Button size="sm" variant="ghost" disabled={!next} onClick={() => move([i.id])}>Move to next</Button></PermissionGate>)) : 'Everything in scope is resolved.'}
        </SectionCard>
        <SectionCard title={`Fixed in this ${t.term('version').toLowerCase()} (${fixed.length - open.length})`}>{fixed.filter((i) => !open.includes(i)).slice(0, 10).map((i) => row(i))}</SectionCard>
        <SectionCard title={`Affecting this ${t.term('version').toLowerCase()} (${affects.length})`}>{affects.map((i) => row(i))}</SectionCard>
        <SectionCard title="Release notes"><NotesGenerator rel={rel} fixed={fixed} types={refs.types} labels={refs.labels} onSave={(h) => act.patch('releases', rel.id, { notes: h })} onPublish={() => act.patch('releases', rel.id, { published: true })} /></SectionCard>
      </Stack>
    </DetailPage>
  );
}

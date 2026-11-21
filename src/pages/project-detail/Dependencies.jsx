import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Picker } from '../../ui-kit/Picker/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';

/** Project dependencies: blocks / blocked by, with a date-conflict warning (blocker ends after the dependent starts). */
export function Dependencies({ p, projects, deps, edit, act }) {
  const by = Object.fromEntries(projects.map((x) => [x.id, x]));
  const blocks = deps.filter((d) => d.from === p.id);
  const blocked = deps.filter((d) => d.to === p.id);
  const row = (d, other, conflict) => (
    <MiniRow key={d.id} title={<a href={`#/project/${other.id}`}>{other.name}</a>} meta={other.targetDate}
      trailing={<>{conflict && <Chip tone="danger" icon="warning">Dates conflict</Chip>}{edit && <IconButton icon="x" size="sm" label={`Remove dependency on ${other.name}`} onClick={() => act.remove('deps', d.id)} />}</>} />
  );
  const add = (id) => id && act.add('deps', { id: `dep-${Date.now()}`, from: p.id, to: id });
  const options = projects.filter((x) => x.id !== p.id && !blocks.some((d) => d.to === x.id)).map((x) => ({ id: x.id, label: x.name }));
  const clash = blocks.some((d) => by[d.to] && p.targetDate > by[d.to].startDate);
  return (
    <Stack dir="col" gap="5" align="stretch">
      {clash && <Banner tone="warning" title="Date conflict">This project ends after a dependent project starts.</Banner>}
      <SectionCard title="Blocks" actions={edit && <Picker label="Add dependency" options={options} onChange={add} trigger={<Button size="sm" icon="plus">Add</Button>} />}>
        {blocks.length ? <div>{blocks.map((d) => row(d, by[d.to], p.targetDate > by[d.to].startDate))}</div> : <EmptyState icon="link" title="Blocks nothing" />}
      </SectionCard>
      <SectionCard title="Blocked by">
        {blocked.length ? <div>{blocked.map((d) => row(d, by[d.from], by[d.from].targetDate > p.startDate))}</div> : <EmptyState icon="link" title="Not blocked" />}
      </SectionCard>
    </Stack>
  );
}

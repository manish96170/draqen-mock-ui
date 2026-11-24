import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { Picker } from '../../ui-kit/Picker/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { useToast } from '../../ui-kit/Toast/index.jsx';
import { sel } from '../../store/selectors.js';
import { useStructure } from '../../store/structure.js';
import { byIdMap, epicOf, checkParent, setEpicPatch, epicsOn, isEpic } from '../../store/hierarchy.js';
import { useNavigate } from '../../router/index.jsx';

/** Epic, parent and project of one issue (ADR-015): epic only where the team enabled it, same-team parent, project copied from the epic once. */
export function Hierarchy({ issue, team, readOnly, update }) {
  const nav = useNavigate();
  const toast = useToast();
  const all = useSelector(sel.issues.selectAll);
  const projects = useSelector(sel.projects.selectAll);
  const { s } = useStructure();
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const byId = useMemo(() => byIdMap(all), [all]);
  const epic = epicOf(issue, byId);
  const parent = issue.parentId ? byId.get(issue.parentId) : null;
  const epics = all.filter((i) => isEpic(i) && i.teamId === issue.teamId && i.id !== issue.id);
  const on = epicsOn(team, s.settings);
  const project = projects.find((p) => p.id === issue.projectId);
  const opts = { maxDepth: s.settings.maxSubIssueDepth };
  const chip = (i) => <Button variant="ghost" size="sm" onClick={() => nav(`/issue/${i.key}`)}>{i.key} {i.title}</Button>;
  const pickEpic = (id) => {
    if (!id) return update(issue.id, { parentId: null });
    const e = byId.get(id);
    const ok = checkParent(issue, e, byId, opts);
    if (!ok.ok) { setError(ok.message); return undefined; }
    const { patch, copiedProject } = setEpicPatch(issue, e);
    setError('');
    return update(issue.id, patch).then(() => copiedProject && toast.push({ title: `Project ${projects.find((p) => p.id === patch.projectId)?.name || ''} copied from the epic once. It is now an ordinary field.` }));
  };
  const setParent = () => {
    const p = all.find((i) => i.key === key.trim().toUpperCase());
    if (!p) { setError(`No issue ${key.trim().toUpperCase() || ''} found.`); return; }
    const ok = checkParent(issue, p, byId, opts);
    if (!ok.ok) { setError(ok.message); return; }
    setError(''); setKey(''); update(issue.id, { parentId: p.id });
  };
  if (!on && !epic && !isEpic(issue) && !parent) return null;
  return (
    <SectionCard title="Hierarchy" description="Cross-team work goes in a project. Team-specific work goes under an epic.">
      <Stack dir="col" align="stretch" gap="3">
        {isEpic(issue) ? (
          <PropertyRow label="Epic of team" readOnly><Chip>{team.name}</Chip>{project ? <Chip icon="folder">Linked to {project.name}</Chip> : <Chip>No project</Chip>}</PropertyRow>
        ) : (
          <>
            {(on || epic) && (
              <PropertyRow label="Epic" readOnly={readOnly || (parent && !isEpic(parent))}>
                {parent && !isEpic(parent) ? (epic ? chip(epic) : <Chip>None</Chip>)
                  : <Picker label="Epic" options={[{ id: '', label: 'No epic' }, ...epics.map((e) => ({ id: e.id, label: `${e.key} ${e.title}` }))]} value={epic?.id || ''} onChange={pickEpic}
                    trigger={<Button variant="ghost" size="sm" disabled={readOnly}>{epic ? `${epic.key} ${epic.title}` : 'No epic'}</Button>} />}
              </PropertyRow>
            )}
            <PropertyRow label="Project" readOnly><Chip icon="folder">{project?.name || 'No project'}</Chip></PropertyRow>
            <PropertyRow label="Parent issue" readOnly>{parent ? chip(parent) : <Chip>None</Chip>}</PropertyRow>
            {!readOnly && (
              <Stack gap="3" align="end">
                <Input aria-label="Set parent by key" placeholder="Parent key, e.g. ENG-12" value={key} onChange={(e) => setKey(e.target.value)} />
                <Button size="sm" disabled={!key.trim()} onClick={setParent}>Set parent</Button>
                {parent && <Button size="sm" onClick={() => update(issue.id, { parentId: null })}>Clear parent</Button>}
              </Stack>
            )}
          </>
        )}
        <p style={{ margin: 0 }}>Parent and child must be in the same team ({team.name}).</p>
        {error && <Banner tone="danger" title="Parent not set">{error}</Banner>}
      </Stack>
    </SectionCard>
  );
}

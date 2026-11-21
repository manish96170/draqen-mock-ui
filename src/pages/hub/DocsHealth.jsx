import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { StatTile } from '../../ui-kit/StatTile/index.jsx';
import { CodeBlock } from '../../ui-kit/CodeBlock/index.jsx';
import { ArtifactTile } from '../../ui-kit/ArtifactTile/index.jsx';

const GROUPS = [['merge-', 'Catalogue merge', 'Latest catalogs/MERGE-REPORT.md (merge.py)', '/#/diagram/catalogs--MERGE-REPORT'], ['wu-', 'Work units and build order', 'tools/work-units/work-units.json and 19-build-order.md', '/#/diagram/19-build-order'], ['db-', 'Database extraction', 'Latest db/EXTRACT-REPORT.md', '/#/diagram/db--EXTRACT-REPORT']];
const copy = (text) => navigator.clipboard?.writeText(text);

/** Display-only: results of the latest generator runs, read from the reports at `hub:sync` time, plus the commands to rerun them. */
export function DocsHealth({ health }) {
  return (
    <>
      {GROUPS.map(([prefix, title, desc, href]) => (
        <SectionCard key={prefix} title={title} description={desc} footer={<ArtifactTile href={href} title="Open the report" />}>
          <div role="list" style={{ display: 'grid', gap: 8 }}>
            {health.items.filter((i) => i.id.startsWith(prefix)).map((i) => <div role="listitem" key={i.id}><StatTile label={i.label} value={i.value} tone={i.tone} hint={i.note} /></div>)}
          </div>
        </SectionCard>
      ))}
      <SectionCard title="Rerun the generators" description="Display only: run these in a terminal, then reload.">
        <div style={{ display: 'grid', gap: 8 }}>
          {health.commands.map((c) => <CodeBlock key={c.cmd} label={`${c.label} (in ${c.cwd})`} code={c.cmd} onCopy={copy} />)}
        </div>
      </SectionCard>
    </>
  );
}

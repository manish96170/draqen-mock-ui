import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SelectRow, SwitchRow } from '../../store/PrefRows.jsx';

const LAYOUTS = [{ id: 'unified', label: 'Unified' }, { id: 'split', label: 'Split' }];

/** Default diff options for the Files tab. */
export function DiffSection({ ctx }) {
  return (
    <SectionCard title="Diff" description="Starting values for the Files tab. You can still change them on each pull request.">
      <SelectRow ctx={ctx} k="diffLayout" label="Default layout" hint="Split is not available below 900 px" options={LAYOUTS} />
      <SwitchRow ctx={ctx} k="structural" label="Structural highlighting" hint="Mark the words that changed inside changed lines" />
      <SwitchRow ctx={ctx} k="hideTest" label="Hide test files" />
      <SwitchRow ctx={ctx} k="hideGenerated" label="Hide generated files" />
      <SwitchRow ctx={ctx} k="hideReviewed" label="Hide reviewed files" />
    </SectionCard>
  );
}

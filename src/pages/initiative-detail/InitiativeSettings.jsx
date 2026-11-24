import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { SettingRow } from '../../ui-kit/SettingRow/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';

/** Settings tab of an initiative: name, slug, archive, delete (projects are detached, not deleted). */
export function InitiativeSettings({ ini, save, archive, remove }) {
  return (
    <Stack dir="col" align="stretch" gap="5">
      <SectionCard title="Name and address">
        <SettingRow label="Name"><Input aria-label="Initiative name" defaultValue={ini.name} onBlur={(e) => e.target.value.trim() && save({ name: e.target.value.trim() })} /></SettingRow>
        <SettingRow label="Slug" hint="Used in the URL"><Input aria-label="Initiative slug" defaultValue={ini.slug} onBlur={(e) => e.target.value.trim() && save({ slug: e.target.value.trim() })} /></SettingRow>
      </SectionCard>
      <SectionCard title="Archive and delete" description="Deleting an initiative detaches its projects. The projects stay.">
        <Stack gap="3"><Button onClick={archive}>Archive</Button><Button variant="danger" onClick={remove}>Delete initiative</Button></Stack>
      </SectionCard>
    </Stack>
  );
}

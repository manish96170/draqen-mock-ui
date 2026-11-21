import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export function Templates({ onUse, onImport, onExport }) {
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Stack gap="3"><Button icon="import" onClick={onImport}>Import JSON</Button><Button onClick={onExport}>Export all as JSON</Button></Stack>
      <Stack gap="4" wrap align="stretch">
        {SEEDS.automation.templates.map((t) => (
          <SectionCard key={t.id} title={t.name} footer={<Button size="sm" onClick={() => onUse(t)}>Use template</Button>}><Chip>{t.trigger}</Chip></SectionCard>
        ))}
      </Stack>
    </Stack>
  );
}

import { RichTextEditor } from '../../ui-kit/RichTextEditor/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Textarea } from '../../ui-kit/Textarea/index.jsx';
import { useT } from '../../i18n/index.jsx';

/** Fields only shown when configured for the chosen type (acceptance criteria, resolution notes). */
export function TypeFields({ form, patch, cfg, missing, showErrors }) {
  const t = useT();
  return (
    <>
      {cfg.acceptance && (
        <div data-field="acceptance">
          <FormField label={t('create.acceptance')} required={cfg.required.includes('acceptance')} error={showErrors && missing.includes('acceptance') ? t('create.required') : ''}>
            <RichTextEditor label={t('create.acceptance')} value={form.acceptance} resetKey={`${form.typeId}-ac`} minHeight={64} onChange={(v) => patch({ acceptance: v })} />
          </FormField>
        </div>
      )}
      {cfg.resolution && <FormField label={t('create.resolution')} hint={t('create.resolution.hint')}><Textarea rows={2} value={form.resolution} onChange={(e) => patch({ resolution: e.target.value })} /></FormField>}
    </>
  );
}

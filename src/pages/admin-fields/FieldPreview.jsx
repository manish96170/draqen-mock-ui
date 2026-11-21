import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { PropertyRow } from '../../ui-kit/PropertyRow/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';
import { effective } from './resolve.js';

const ROLES = [...SEEDS.adminConfig.roles, 'customer'].map((r) => ({ id: r, label: r }));
const { fieldBase: base, fields } = SEEDS.adminConfig;

export function FieldPreview({ cfg, keys, role, setRole }) {
  const customer = role === 'customer';
  const eff = (f, p) => effective(cfg, base, f.id, p, keys).value;
  const shown = fields.filter((f) => eff(f, 'visible') && (!customer || eff(f, 'custVisible')));
  const label = (f) => eff(f, 'label') || f.name;
  const issues = shown.filter((f) => eff(f, 'required') !== 'never' && eff(f, 'custVisible') !== undefined && eff(f, 'custEdit') === 'never' && customer);
  return (
    <>
      <FormField label="Preview as"><Select options={ROLES} value={role} onChange={setRole} /></FormField>
      {issues.length > 0 && <Banner tone="warning">Required but not customer-editable: {issues.map((f) => f.name).join(', ')}</Banner>}
      <SectionCard title="Create form">
        {shown.filter((f) => eff(f, 'placement').includes('create')).map((f) => (
          <FormField key={f.id} label={label(f)} required={eff(f, 'required') === 'on create' || eff(f, 'required') === 'always'} hint={eff(f, 'help')}>
            <Input disabled={customer && eff(f, 'custEdit') === 'never'} defaultValue={eff(f, 'def')} />
          </FormField>
        ))}
      </SectionCard>
      <SectionCard title="Issue sidebar">
        {shown.filter((f) => eff(f, 'placement').includes('sidebar')).map((f) => <PropertyRow key={f.id} label={label(f)}>{eff(f, 'group')}</PropertyRow>)}
      </SectionCard>
    </>
  );
}

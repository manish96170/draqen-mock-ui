import { FormField } from '../../ui-kit/FormField/index.jsx';
import { Input } from '../../ui-kit/Input/index.jsx';
import { Select } from '../../ui-kit/Select/index.jsx';
import { Switch } from '../../ui-kit/Switch/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';

const noop = () => {};
const o = (...a) => a.map((x) => ({ id: x, label: x }));

export const GeneralSection = () => (
  <>
    <FormField label="Workspace name"><Input defaultValue="Acme" /></FormField>
    <FormField label="URL key" hint="Used in links"><Input defaultValue="acme" /></FormField>
  </>
);

export const RegionalSection = () => (
  <>
    <FormField label="Timezone"><Select options={o('UTC', 'Europe/Berlin', 'America/New_York')} value="UTC" onChange={noop} /></FormField>
    <FormField label="Date format"><Select options={o('yyyy-mm-dd', 'dd/mm/yyyy', 'mm/dd/yyyy')} value="yyyy-mm-dd" onChange={noop} /></FormField>
    <FormField label="First day of week"><Select options={o('Monday', 'Sunday', 'Saturday')} value="Monday" onChange={noop} /></FormField>
    <FormField label="Business hours"><Input defaultValue="Mon-Fri 09:00-17:00" /></FormField>
  </>
);

export function LanguagesSection({ langs }) {
  return (
    <>
      <FormField label="Default language"><Select options={langs} value="en" onChange={noop} /></FormField>
      {langs.map((l) => <div key={l.id}><Switch label={l.label} checked onChange={noop} />{l.id === 'en' && <Chip>Fallback</Chip>}</div>)}
    </>
  );
}

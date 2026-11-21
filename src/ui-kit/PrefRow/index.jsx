import { SettingRow } from '../SettingRow/index.jsx';
import { Select } from '../Select/index.jsx';
import { Switch } from '../Switch/index.jsx';

/**
 * One preference: label + select or switch + inherited/overridden/locked source. Store-free.
 * @param {{kind?:'select'|'switch', label:string, hint?:string, value:any, options?:{id:string,label:string}[], onChange:(v:any)=>void, overridden?:boolean, locked?:boolean, from?:string, onReset?:()=>void}} props
 */
export function PrefRow({ kind = 'select', label, hint, value, options, onChange, overridden, locked, from, onReset }) {
  const source = locked ? 'locked' : overridden ? 'overridden' : 'inherited';
  return (
    <SettingRow label={label} hint={hint} source={source} from={from} onReset={onReset}>
      {kind === 'switch'
        ? <Switch aria-label={label} disabled={locked} checked={!!value} onChange={onChange} />
        : <Select aria-label={label} disabled={locked} value={String(value)} onChange={onChange} options={options} />}
    </SettingRow>
  );
}

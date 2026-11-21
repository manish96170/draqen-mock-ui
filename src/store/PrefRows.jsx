import { PrefRow } from '../ui-kit/PrefRow/index.jsx';

/** Adapters binding PrefRow to usePrefs(): `ctx = { prefs, stored, set, reset }`. */
export function SelectRow({ k, label, hint, options, ctx, locked, value, from = 'Workspace default', onChange }) {
  const { prefs, stored, set, reset } = ctx;
  return <PrefRow label={label} hint={hint} options={options} locked={locked} from={from} value={value ?? prefs[k]} overridden={k in stored} onReset={() => reset(k)} onChange={(v) => (onChange ? onChange(v) : set({ [k]: v }))} />;
}

export function SwitchRow({ k, label, hint, ctx, locked, from = 'Workspace default' }) {
  const { prefs, stored, set, reset } = ctx;
  return <PrefRow kind="switch" label={label} hint={hint} locked={locked} from={from} value={prefs[k]} overridden={k in stored} onReset={() => reset(k)} onChange={(v) => set({ [k]: v })} />;
}

export const opts = (t, prefix, ids) => ids.map((id) => ({ id, label: t(`${prefix}.${id}`) }));

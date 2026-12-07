import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useHostConfig } from '../shell/hostConfig.js';
import { personaById } from '../personas/index.js';
import { aiFilterVisible } from './state.js';
import { AiFilterBox } from './AiFilterBox.jsx';

/** Render prop for the `top` slot of the filter builder, or undefined when the box must not exist (permission `ai.use`, entitlement `ai`, host setting, provider). */
export function useAiTop({ fields, refs, filter, setFilter }) {
  const { can, entitled } = useCapabilities();
  const [host] = useHostConfig();
  const offline = useSelector((s) => s.settings.offline);
  const meId = personaById(useSelector((s) => s.settings.persona)).memberId;
  const visible = aiFilterVisible({ canUse: can('ai.use'), entitled: entitled('ai'), host });
  const ctx = useMemo(() => ({ meId, statuses: refs.statuses, currentCycleId: refs.cycles.find((c) => c.state === 'current')?.id }), [meId, refs.statuses, refs.cycles]);
  return useMemo(() => (visible ? ({ close }) => <AiFilterBox vocab={fields} ctx={ctx} filter={filter} setFilter={setFilter} close={close} host={host} offline={offline} /> : undefined), [visible, fields, ctx, filter, setFilter, host, offline]);
}

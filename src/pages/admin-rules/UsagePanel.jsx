import { UsageMeter } from '../../ui-kit/UsageMeter/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { SEEDS } from '../../data/seeds/index.js';

export function UsagePanel() {
  const u = SEEDS.automation.usage;
  return (
    <Stack dir="col" gap="4" align="stretch">
      <UsageMeter label="Rule runs this month" used={u.used} limit={u.limit} unit="runs" hint={`Plan ${u.plan}. At 100% rules pause and admins are notified; nothing is dropped silently.`} />
      <UsageMeter label="Rules in workspace" used={8} limit={u.maxRules} />
      {u.used / u.limit >= 0.8 && <Banner tone="warning" title="80% of monthly runs used.">Rules will pause at {u.limit.toLocaleString()} runs.</Banner>}
      <Banner tone="info" title="Limits.">Raising limits above the defaults ({u.maxActions} actions per rule, {u.maxRules} rules) can increase the bill, needs confirmation and is audited. Loop guard: depth {u.loopDepth}; auto-disable after {u.autoDisableAfter} failures.</Banner>
    </Stack>
  );
}

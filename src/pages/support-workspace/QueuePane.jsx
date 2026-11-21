import { MiniRow } from '../../ui-kit/MiniRow/index.jsx';
import { SlaCountdown } from '../../ui-kit/SlaCountdown/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { inView } from '../../store/support.js';

export function QueuePane({ current, all, me, customers, onOpen, t }) {
  const list = all.filter((x) => x.id === current || inView(x, 'mine', me) || inView(x, 'unassigned')).sort((a, b) => (a.resolution ?? 9e9) - (b.resolution ?? 9e9)).slice(0, 30);
  return (
    <Stack dir="col" gap="1" align="stretch">
      {list.map((x) => (
        <MiniRow key={x.id} active={x.id === current} onClick={() => onOpen(x.id)} leading={<PriorityIcon level={x.priority} />} kicker={`${x.key} · ${customers[x.customerId]?.name}`} title={x.subject}
          meta={<SlaCountdown minutes={x.resolution} paused={x.paused} labels={{ left: t('sup.sla.left'), breached: t('sup.sla.breached'), paused: t('sup.sla.paused') }} />} />
      ))}
    </Stack>
  );
}

import { Select } from '../../ui-kit/Select/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Avatar } from '../../ui-kit/Avatar/index.jsx';
import { Chip } from '../../ui-kit/Chip/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { Menu } from '../../ui-kit/Menu/index.jsx';
import { IconButton } from '../../ui-kit/IconButton/index.jsx';
import { PriorityIcon } from '../../ui-kit/PriorityIcon/index.jsx';
import { SlaCountdown } from '../../ui-kit/SlaCountdown/index.jsx';
import { supportActions } from '../../store/support.js';

export function TicketHeader({ tk, members, me, onMerge, t }) {
  const labels = { left: t('sup.sla.left'), breached: t('sup.sla.breached'), paused: t('sup.sla.paused') };
  return (
    <Stack dir="col" gap="4" align="stretch">
      <Stack justify="between"><Stack gap="4"><PriorityIcon level={tk.priority} /><strong>{tk.key}</strong></Stack>
        <Stack gap="3">
          <Select aria-label={t('issue.status')} value={tk.status} onChange={(v) => supportActions.patchTicket(tk.id, { status: v })} options={['new', 'open', 'pending', 'resolved'].map((s) => ({ id: s, label: t(`sup.status.${s}`) }))} />
          {tk.assigneeId === me.memberId ? <Chip icon="user">{t('sup.ws.yours')}</Chip> : <Button icon="user" kbd="I" onClick={() => supportActions.claim(tk.id, me.memberId)}>{t('sup.queue.claim')}</Button>}
          <Menu label={t('sup.ws.actions')} trigger={<IconButton icon="more" label={t('sup.ws.actions')} />} items={[{ id: 'merge', label: t('sup.ws.merge'), icon: 'link', onSelect: onMerge }]} />
        </Stack></Stack>
      <Stack gap="5" wrap>
        <span>{tk.subject}</span>
        <Stack gap="3"><Avatar id={tk.assigneeId} name={members[tk.assigneeId]?.name} />{members[tk.assigneeId]?.name || t('sup.ws.unassigned')}</Stack>
        <SlaCountdown kind={t('sup.queue.res')} minutes={tk.resolution} paused={tk.paused} labels={labels} />
        {tk.firstResponse != null && <SlaCountdown kind={t('sup.queue.fr')} minutes={tk.firstResponse} labels={labels} />}
      </Stack>
    </Stack>
  );
}

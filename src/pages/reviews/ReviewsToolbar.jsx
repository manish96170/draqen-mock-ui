import { FilterBuilder } from '../../ui-kit/FilterBuilder/index.jsx';
import { ReviewDisplayMenu } from '../../ui-kit/ReviewDisplayMenu/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { Stack } from '../../ui-kit/Stack/index.jsx';
import { TAB_LABEL } from '../../store/useReviewList.js';

export function ReviewsToolbar({ state, api, fields, prefs, setPrefs, onOpenUrl }) {
  const d = state.display;
  return (
    <Stack gap="4" wrap>
      <FilterBuilder fields={fields} value={d.filter} onChange={(filter) => api.patch({ filter })} />
      <ReviewDisplayMenu display={d} onDisplay={api.patch} tabs={state.order.map((id) => ({ id, label: TAB_LABEL[id] }))} onTabs={api.setOrder}
        teamRequests={{ list: prefs.teamReqInList, badge: prefs.teamReqInBadge }} onTeamRequests={(p) => setPrefs(Object.fromEntries(Object.entries(p).map(([k, v]) => [k === 'list' ? 'teamReqInList' : 'teamReqInBadge', v])))} />
      <Button icon="link" onClick={onOpenUrl}>Open PR by URL</Button>
    </Stack>
  );
}

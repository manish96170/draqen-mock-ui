import { useState } from 'react';
import { ListPage } from '../../templates/index.js';
import { Tabs } from '../../ui-kit/Tabs/index.jsx';
import { EmptyState } from '../../ui-kit/EmptyState/index.jsx';
import { Banner } from '../../ui-kit/Banner/index.jsx';
import { Button } from '../../ui-kit/Button/index.jsx';
import { OpenByUrlDialog } from '../../ui-kit/OpenByUrlDialog/index.jsx';
import { useAction, useKeyScope } from '../../keymap/KeymapProvider.jsx';
import { providerUrl, prHref } from '../../store/useReviews.js';
import { useReviewList, TAB_LABEL } from '../../store/useReviewList.js';
import { usePrefs } from '../../store/usePrefs.js';
import { exampleUrls, resolveUrl } from '../../store/reviewUrl.js';
import { requestedOf } from '../../store/reviewQueries.js';
import { useNavigate } from '../../router/index.jsx';
import { filterOptions } from './reviewList.js';
import { useReviewView } from './useReviewView.js';
import { ReviewsToolbar } from './ReviewsToolbar.jsx';
import { ReviewGroup } from './ReviewGroup.jsx';

const EMPTY = { review: ['Nothing waiting for you', 'Review requests for you appear here.'], created: ['You have no open pull requests', 'Pull requests you open on a connected account appear here.'] };

export default function ReviewsPage() {
  const nav = useNavigate();
  const [state, api] = useReviewList();
  const [prefs, setPrefs] = usePrefs();
  const [url, setUrl] = useState(false);
  const [active, setActive] = useState(0);
  const { rv, ctx, visible, groups, flat, counts, viaTeam, filtered } = useReviewView(state);
  const cur = flat[Math.min(active, flat.length - 1)];
  useKeyScope('list');
  useAction('list.next', () => setActive((i) => Math.min(flat.length - 1, i + 1)));
  useAction('list.prev', () => setActive((i) => Math.max(0, i - 1)));
  useAction('list.open', () => cur && nav(`/review/${cur.id}`));
  useAction('review.openProvider', () => cur && window.open(providerUrl(cur), '_blank', 'noopener'));
  const tabs = state.order.map((id) => ({ id, label: TAB_LABEL[id], count: counts[id] }));
  const [title, hint] = filtered ? ['No pull requests match', 'Clear the filters to see everything in this tab.'] : EMPTY[state.tab];
  return (
    <ListPage title="Reviews" subtitle={`${flat.length} shown`} toolbar={<ReviewsToolbar state={state} api={api} fields={filterOptions(visible, ctx)} prefs={prefs} setPrefs={setPrefs} onOpenUrl={() => setUrl(true)} />}
      banner={visible.length < rv.prs.length ? <Banner tone="info">{rv.prs.length - visible.length} change requests are hidden because reviews are off for their team.</Banner> : null}>
      <Tabs label="Review lists" tabs={tabs} value={state.tab} onChange={(t) => { api.setTab(t); setActive(0); }} />
      {groups.map((g) => <ReviewGroup key={g.key} group={g} rv={rv} activeId={cur?.id} pinned={state.pinned} display={state.display} api={api} prHref={(pr) => prHref(pr, prefs.openIn)} viaTeam={(p) => (requestedOf(p, rv.me) ? null : viaTeam(p))} />)}
      {!flat.length && <EmptyState icon="code" title={title} description={hint} action={filtered ? <Button onClick={api.clearFilters}>Clear filters</Button> : undefined} />}
      <OpenByUrlDialog open={url} onClose={() => setUrl(false)} examples={exampleUrls(rv.prs)} resolve={(p) => resolveUrl(rv.prs, p)} onOpen={(id) => nav(`/review/${id}`)} />
    </ListPage>
  );
}

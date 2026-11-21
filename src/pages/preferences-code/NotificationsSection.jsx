import { SectionCard } from '../../ui-kit/SectionCard/index.jsx';
import { ReviewNotifSettings } from '../../ui-kit/ReviewNotifSettings/index.jsx';

/** Review notifications; each maps to an Inbox type (review_activity, review_request, review_checks). */
export function NotificationsSection({ prefs, set }) {
  const values = { comments: prefs.notifComments, requests: prefs.notifReviewRequests, teamRequests: prefs.notifTeamRequests, checks: prefs.notifChecks };
  const key = { comments: 'notifComments', requests: 'notifReviewRequests', teamRequests: 'notifTeamRequests', checks: 'notifChecks' };
  return (
    <SectionCard title="Review notifications" description="They arrive in your Inbox as Review requests, Review activity and Review checks.">
      <ReviewNotifSettings values={values} onChange={(p) => set(Object.fromEntries(Object.entries(p).map(([k, v]) => [key[k], v])))} />
    </SectionCard>
  );
}

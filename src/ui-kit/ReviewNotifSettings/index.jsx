import { Select } from '../Select/index.jsx';
import { Switch } from '../Switch/index.jsx';
import { SettingRow } from '../SettingRow/index.jsx';

export const COMMENT_MODES = [{ id: 'all', label: 'All' }, { id: 'exclude_bots', label: 'Exclude bots' }, { id: 'none', label: 'None' }];

/**
 * Review notification settings (F29 5, RULE-45): comments & reviews (all / exclude bots / none), review requests, team review requests
 * (teams of 10 or fewer; needs review requests on), checks & merge queue. These map to the inbox types review_activity, review_request and review_checks.
 * @param {{values:{comments:string, requests:boolean, teamRequests:boolean, checks:boolean}, onChange:(patch:any)=>void, teamMax?:number}} props
 */
export function ReviewNotifSettings({ values: v, onChange, teamMax = 10 }) {
  return (
    <div>
      <SettingRow label="Comments & reviews" hint="Inbox type: review activity. Exclude bots hides bot comments." source="inherited" from="Workspace default">
        <Select aria-label="Comments and reviews" value={v.comments} options={COMMENT_MODES} onChange={(comments) => onChange({ comments })} />
      </SettingRow>
      <SettingRow label="Review requests" hint="Inbox type: review request." source="inherited" from="Workspace default">
        <Switch aria-label="Review requests" checked={v.requests} onChange={(requests) => onChange({ requests, ...(requests ? {} : { teamRequests: false }) })} />
      </SettingRow>
      <SettingRow label="Team review requests" hint={`Only teams of ${teamMax} people or fewer notify you. Needs review requests on.`} source="inherited" from="Workspace default">
        <Switch aria-label="Team review requests" checked={v.teamRequests && v.requests} disabled={!v.requests} onChange={(teamRequests) => onChange({ teamRequests })} />
      </SettingRow>
      <SettingRow label="Checks & merge queue" hint="Inbox type: review checks. Failed checks and merge queue removals." source="inherited" from="Workspace default">
        <Switch aria-label="Checks and merge queue" checked={v.checks} onChange={(checks) => onChange({ checks })} />
      </SettingRow>
    </div>
  );
}

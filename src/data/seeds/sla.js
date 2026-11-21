const T = (p, fr, res) => ({ priority: p, firstResponse: fr, resolution: res });
export default {
  policies: [
    { id: 'sp-1', name: 'Enterprise customers', order: 1, filter: 'Customer tier = Enterprise', calendar: 'cal-1', timeType: 'business', open: 41,
      targets: [T('Urgent', 15, 240), T('High', 60, 480), T('Medium', 240, 1440), T('Low', 480, 4320)] },
    { id: 'sp-2', name: 'Bug tickets', order: 2, filter: 'Issue type = Bug AND Team = Support', calendar: 'cal-1', timeType: 'business', open: 88,
      targets: [T('Urgent', 30, 480), T('High', 120, 960), T('Medium', 480, 2880), T('Low', 960, 7200)] },
    { id: 'sp-3', name: 'Default (fallback)', order: 3, filter: 'Everything else', calendar: 'cal-2', timeType: 'calendar', open: 212,
      targets: [T('Urgent', 60, 720), T('High', 240, 1440), T('Medium', 720, 4320), T('Low', 1440, 10080)] },
  ],
  calendars: [
    { id: 'cal-1', name: 'EU business hours', tz: 'Europe/Berlin', days: 'Mon-Fri', hours: '09:00-17:30', scope: 'Workspace default', holidays: [['2026-12-25', 'Christmas Day'], ['2026-12-26', 'Boxing Day'], ['2027-01-01', 'New Year']] },
    { id: 'cal-2', name: '24x7', tz: 'UTC', days: 'Mon-Sun', hours: '00:00-24:00', scope: 'Tier: Enterprise', holidays: [] },
    { id: 'cal-3', name: 'US support', tz: 'America/New_York', days: 'Mon-Fri', hours: '08:00-20:00', scope: 'Team: Support US', holidays: [['2026-11-26', 'Thanksgiving']] },
  ],
  pauseRules: [
    { id: 'pr-1', when: 'Status is Waiting on customer', reason: 'Waiting on customer' },
    { id: 'pr-2', when: 'Label is pending-third-party', reason: 'Third party' },
  ],
  escalations: [
    { id: 'es-1', at: 50, action: 'Notify assignee' }, { id: 'es-2', at: 75, action: 'Notify lead and post to #support-escalations' },
    { id: 'es-3', at: 100, action: 'Raise priority and reassign to lead' }, { id: 'es-4', at: 125, action: 'Run rule "Escalate on SLA breach"' },
  ],
  report: { compliance: 94, breaches: 17, avgFirstResponse: 38, avgResolution: 612, byTeam: [['Support', 92], ['Platform', 97], ['Success', 95]], trend: [90, 91, 93, 92, 94, 94] },
  overrides: [
    { id: 'ov-1', issue: 'DQ-210', by: 'Sam Support', action: 'Extend +4 h', reason: 'Customer on holiday', at: '2026-11-17 15:00' },
    { id: 'ov-2', issue: 'DQ-188', by: 'Lena Lead', action: 'Stop clock', reason: 'Duplicate of DQ-150', at: '2026-11-16 10:12' },
  ],
};

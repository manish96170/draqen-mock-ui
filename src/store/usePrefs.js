import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { settingsActions } from './index.js';

export const PREF_DEFAULTS = {
  fontSize: 'md', pointerCursor: false, underlineLinks: false, timezone: 'UTC', dateFormat: 'iso', timeFormat: '24h', numberFormat: 'en', firstDay: 'mon',
  homePage: '/team/ENG/issues', autoAssignCreate: false, autoAssignStart: true, submitKey: 'mod+enter', emoji: true, sameTab: true, defaultLayout: 'list', rememberType: true,
  translate: 'off', translateTo: 'en', showOriginal: true,
  reduceMotion: false, largerTargets: false, srHints: false, focusRing: 'default', singleKeys: true,
  digest: 'off', quietHours: false, snooze: '1h',
  notif: {}, shortcuts: {},
  mergeStrategy: 'squash', codeThemeLight: 'draqen-light', codeThemeDark: 'draqen-dark', diagonalLines: false, autoConvertDraft: true, openIn: 'draqen',
  reviewsEnabled: true, notifComments: 'all', notifReviewRequests: true, notifTeamRequests: true, notifChecks: true,
  teamReqInList: true, teamReqInBadge: false, codeFontSize: 12, codeLineHeight: 165, codeThemeBg: false, structural: false, diffLayout: 'unified', hideTest: false, hideGenerated: true, hideReviewed: false,
};

/** User preferences stored in settings.prefs: `[prefs, set(patch), reset(keys)]`. Applied immediately through tokens/attributes. */
export function usePrefs() {
  const dispatch = useDispatch();
  const stored = useSelector((s) => s.settings.prefs);
  const set = useCallback((patch) => dispatch(settingsActions.set({ prefs: { ...stored, ...patch } })), [dispatch, stored]);
  const reset = useCallback((...keys) => dispatch(settingsActions.set({ prefs: Object.fromEntries(Object.entries(stored).filter(([k]) => !keys.includes(k))) })), [dispatch, stored]);
  return [{ ...PREF_DEFAULTS, ...stored }, set, reset, stored];
}

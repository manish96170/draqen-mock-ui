/** Realtime transport policy: ONE resolver (mirror of server realtime.PolicyFor) plus the config document of GET /v1/me/realtime-config. */
export const CHANNELS = ['issue', 'inbox', 'thread', 'list', 'presence'];
export const RT_DEFAULTS = {
  mode: 'hybrid', pollIntervalS: 5, pushChannels: ['issue', 'inbox', 'thread'], fallbackToPoll: true, maxConnectionsPerUser: 3,
  instancePushEnabled: true, minPollIntervalS: 1, planFloorS: 0, teams: {}, devOverride: '', version: 1,
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Number(n) || lo));
const MODES = ['poll', 'hybrid', 'push'];

/** Plan floors are a PROPOSAL (docs/16, unverified): Free >= 5 s, Pro >= 2 s. */
export const planFloor = (plan) => ({ Free: 5, Pro: 2 })[plan] || 0;

/** Effective interval = max(requested, instance floor, plan floor); the server back-off hint is applied by the poll transport. Team > workspace > instance default; the user override only counts when the dev flag sets it; a disabled instance kill switch forces poll. */
export function policyFor(rt, teamId) {
  const r = { ...RT_DEFAULTS, ...rt };
  const t = (teamId && r.teams?.[teamId]) || {};
  let mode = MODES.includes(r.devOverride) ? r.devOverride : MODES.includes(t.mode) ? t.mode : MODES.includes(r.mode) ? r.mode : 'hybrid';
  if (!r.instancePushEnabled) mode = 'poll';
  const requested = clamp(t.pollIntervalS ?? r.pollIntervalS, 1, 60);
  const floors = [['instance_floor', clamp(r.minPollIntervalS, 1, 60)], ['plan_floor', Math.min(60, r.planFloorS || 0)]];
  const [limit, effective] = floors.reduce((a, f) => (f[1] > a[1] ? f : a), ['requested', requested]);
  return { mode, poll_interval_s: effective, requested_interval_s: requested, interval_limit: limit, push_channels: r.pushChannels };
}

export function resolveConfig(rt, teamIds = []) {
  const ws = policyFor(rt);
  return {
    workspace_default: { mode: ws.mode, poll_interval_s: ws.poll_interval_s, interval_limit: ws.interval_limit },
    teams: Object.fromEntries(teamIds.map((id) => { const p = policyFor(rt, id); return [id, { mode: p.mode, poll_interval_s: p.poll_interval_s }]; })),
    push_channels: ws.push_channels, stream_url: 'wss://stream.mock/v1/stream', ttl_s: 300,
    version: (rt.version || 1), fallback_to_poll: rt.fallbackToPoll !== false,
  };
}

/** Per-(channel, scope) decision: 'push' or 'poll'. */
export function transportFor(config, channel, scope) {
  const p = (scope && config.teams?.[scope]) || config.workspace_default;
  if (p.mode === 'push') return 'push';
  return p.mode === 'hybrid' && config.push_channels.includes(channel) ? 'push' : 'poll';
}
export const intervalFor = (config, scope) => ((scope && config.teams?.[scope]) || config.workspace_default).poll_interval_s;

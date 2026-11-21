import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { sel } from '../../store/index.js';
import { usePrefs } from '../../store/usePrefs.js';
import { personaById } from '../../personas/index.js';
import { configFor, EMPTY_FORM, KEEP_ON_MORE } from './config.js';
import { drafts, isBlank } from './drafts.js';

const strip = (h) => h.replace(/<[^>]*>/g, '').trim();
const has = { title: (f) => f.title.trim(), acceptance: (f) => strip(f.acceptance), priority: (f) => f.priority > 0, customerId: (f) => f.customerId };

/** Form state, per-type required rules, defaults and draft auto-save for the create modal. */
export function useCreateForm({ open, defaultTeamKey, prefill }) {
  const teams = useSelector(sel.teams.selectAll);
  const persona = personaById(useSelector((s) => s.settings.persona));
  const [prefs, setPrefs] = usePrefs();
  const base = useMemo(() => {
    const team = teams.find((x) => x.key === defaultTeamKey) || teams[0];
    const typeId = (prefs.rememberType && prefs.lastType?.[team?.id]) || (team?.key === 'SUP' ? 'ty-request' : 'ty-task');
    return { ...EMPTY_FORM, teamId: team?.id || '', typeId, assigneeId: prefs.autoAssignCreate ? persona.memberId : null };
  }, [teams, defaultTeamKey, prefs.rememberType, prefs.lastType, prefs.autoAssignCreate, persona.memberId]);
  const [form, setForm] = useState(base);
  const [draft, setDraft] = useState(null);
  const touched = useRef(false);
  const patch = useCallback((p) => { touched.current = true; setForm((f) => ({ ...f, ...p })); }, []);
  useEffect(() => {
    if (!open) return;
    touched.current = false;
    const { teamKey, ...rest } = prefill || {};
    const tm = teams.find((x) => x.key === teamKey);
    setForm({ ...base, ...(tm ? { teamId: tm.id } : {}), ...rest });
    drafts.load().then((d) => setDraft(d && !prefill ? d : null));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open || !touched.current) return undefined;
    const id = setTimeout(() => (isBlank(form) ? drafts.clear() : drafts.save(form)), 600);
    return () => clearTimeout(id);
  }, [form, open]);
  const team = teams.find((x) => x.id === form.teamId);
  const cfg = configFor(form.typeId, team);
  const missing = cfg.required.filter((k) => !has[k](form));
  const resume = () => { setForm({ ...base, ...draft.form }); setDraft(null); touched.current = true; };
  const finish = (more) => {
    drafts.clear(); setDraft(null);
    setPrefs({ lastType: { ...(prefs.lastType || {}), [form.teamId]: form.typeId } });
    setForm(more ? { ...base, ...Object.fromEntries(KEEP_ON_MORE.map((k) => [k, form[k]])) } : base);
    touched.current = false;
  };
  return { form, patch, team, cfg, missing, draft, resume, discardDraft: () => { drafts.clear(); setDraft(null); }, finish, set: setForm };
}

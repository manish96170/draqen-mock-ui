import { useCallback, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { updateIssue, deleteIssue, restoreIssue } from './thunks.js';
import { useT } from '../i18n/index.jsx';

/**
 * Shared mutation helper for pages: optimistic update + Undo toast + gate_failed prompt state.
 * Spread `gate` into <GatePromptDialog/>.
 */
export function useIssueActions() {
  const dispatch = useDispatch();
  const toast = useToast();
  const t = useT();
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = useCallback(async (id, patch, { silent } = {}) => {
    try {
      const { prev } = await dispatch(updateIssue(id, patch));
      if (!silent) toast.push({ title: t('toast.updated'), undo: () => dispatch(updateIssue(id, Object.fromEntries(Object.keys(patch).map((k) => [k, prev[k]])))).catch(() => {}) });
      return true;
    } catch (e) {
      if (e.code === 'gate_failed') setPending({ id, patch, message: e.message });
      else toast.push({ title: e.code === 'forbidden' ? t('toast.denied') : `${e.message} (${e.requestId})`, kind: 'error' });
      return false;
    }
  }, [dispatch, toast, t]);

  const remove = useCallback(async (id) => {
    try {
      const row = await dispatch(deleteIssue(id));
      toast.push({ title: t('toast.deleted'), undo: () => dispatch(restoreIssue(row)) });
      return true;
    } catch (e) { toast.push({ title: e.code === 'forbidden' ? t('toast.denied') : e.message, kind: 'error' }); return false; }
  }, [dispatch, toast, t]);

  const gate = {
    open: !!pending, message: pending?.message, busy, title: t('gate.title'), onClose: () => setPending(null), cancelLabel: t('common.cancel'),
    onSubmit: async (notes) => { setBusy(true); const p = pending; await update(p.id, { ...p.patch, resolution: notes }); setBusy(false); setPending(null); },
  };
  return { update, remove, gate };
}

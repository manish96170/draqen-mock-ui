import { useCallback, useEffect, useState } from 'react';
import { api } from '../../mock-api/index.js';
import { useSelector } from 'react-redux';
import { sel } from '../../store/selectors.js';
import { useToast } from '../../ui-kit/Toast/index.jsx';

/** Loads comments for an issue and exposes add(). Authors are resolved to {id,name}. */
export function useComments(issueId) {
  const members = useSelector(sel.members.selectAll);
  const customers = useSelector(sel.customers.selectAll);
  const toast = useToast();
  const [raw, setRaw] = useState([]);
  useEffect(() => {
    let live = true;
    api.comments.list(issueId).then((r) => live && setRaw(r)).catch(() => live && setRaw([]));
    return () => { live = false; };
  }, [issueId]);
  const who = useCallback((id) => members.find((m) => m.id === id) || customers.flatMap((c) => c.contacts).find((c) => c.id === id) || { id, name: 'Unknown' }, [members, customers]);
  const add = useCallback(async ({ body, internal }) => {
    try { const row = await api.comments.add({ issueId, body, internal }); setRaw((l) => [...l, row]); }
    catch (e) { toast.push({ title: e.code === 'forbidden' ? 'You cannot post that kind of comment' : e.message, kind: 'error' }); }
  }, [issueId, toast]);
  return { comments: raw.map((c) => ({ ...c, author: who(c.authorId) })), add };
}

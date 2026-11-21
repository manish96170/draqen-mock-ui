import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { queryClient } from './queryClient.js';
import { selectLookups } from './selectors.js';

/**
 * Runs the filter/group/sort query in the Web Worker. Re-runs when the query or issues change.
 * @returns {{rows:any[], total:number, ms:number, loading:boolean}}
 */
export function useIssueQuery(query) {
  const meta = useSelector(selectLookups);
  const version = useSelector((s) => s.issues.ids.length);
  const stamp = useSelector((s) => s.issues.entities);
  const [res, setRes] = useState({ rows: [], total: 0, ms: 0, loading: true });
  const seq = useRef(0);
  const key = JSON.stringify(query);
  useEffect(() => {
    const n = ++seq.current;
    queryClient.query(query, meta).then((r) => { if (n === seq.current) setRes({ ...r, loading: false }); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, meta, version, stamp]);
  return res;
}

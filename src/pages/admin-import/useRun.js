import { useEffect, useState } from 'react';

/** Fake import run: ticks progress per entity; supports start/pause/resume/rollback. */
export function useRun(entities) {
  const [state, setState] = useState('idle');
  const [done, setDone] = useState(() => Object.fromEntries(entities.map((e) => [e.id, 0])));
  useEffect(() => {
    if (state !== 'running') return undefined;
    const id = setInterval(() => setDone((d) => {
      const next = { ...d };
      for (const e of entities) next[e.id] = Math.min(e.total, d[e.id] + Math.ceil(e.total / 25));
      if (entities.every((e) => next[e.id] >= e.total)) setState('completed');
      return next;
    }), 350);
    return () => clearInterval(id);
  }, [state, entities]);
  const rollback = () => { setDone(Object.fromEntries(entities.map((e) => [e.id, 0]))); setState('rolled back'); };
  return { state, done, start: () => setState('running'), pause: () => setState('paused'), resume: () => setState('running'), rollback };
}

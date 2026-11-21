import { useState, useCallback } from 'react';
import { isCommitEnter } from '../_core/ime.js';

/** Active-descendant navigation over `count` enabled items. */
export function useActive(count, onEnter) {
  const [active, setActive] = useState(0);
  const onKeyDown = useCallback((e) => {
    if (e.key === 'ArrowDown') { setActive((a) => (a + 1) % Math.max(count, 1)); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { setActive((a) => (a - 1 + count) % Math.max(count, 1)); e.preventDefault(); }
    else if (e.key === 'Home') { setActive(0); e.preventDefault(); }
    else if (e.key === 'End') { setActive(count - 1); e.preventDefault(); }
    else if (isCommitEnter(e)) { onEnter?.(active); e.preventDefault(); }
  }, [count, active, onEnter]);
  return { active, setActive, onKeyDown };
}

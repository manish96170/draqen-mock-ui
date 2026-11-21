import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const CommandContext = createContext({ commands: [], register: () => () => {} });
export const useCommandList = () => useContext(CommandContext).commands;

/** Components register commands while mounted: useCommands([{id,label,group,run,shortcut?,perm?,feature?,keywords?}]). */
export function CommandProvider({ children }) {
  const [sets, setSets] = useState({});
  const seq = useRef(0);
  const register = useCallback((list) => {
    const k = ++seq.current;
    setSets((s) => ({ ...s, [k]: list }));
    return () => setSets((s) => { const n = { ...s }; delete n[k]; return n; });
  }, []);
  const commands = useMemo(() => Object.values(sets).flat(), [sets]);
  const value = useMemo(() => ({ commands, register }), [commands, register]);
  return <CommandContext.Provider value={value}>{children}</CommandContext.Provider>;
}

export function useCommands(list, deps) {
  const { register } = useContext(CommandContext);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => register(list), [register, ...(deps || [])]);
}

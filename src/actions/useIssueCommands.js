import { useEffect, useState } from 'react';
import { useStore } from 'react-redux';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useCommands } from '../shell/commands.jsx';
import { useIssueMenu } from './IssueActionsProvider.jsx';

/** Registers the issue actions of `ids` in the command menu (Mod+K): first in the list while a row is focused, an issue page is open or rows are selected. */
export function useIssueCommands(ids) {
  const store = useStore();
  const caps = useCapabilities();
  const req = useIssueMenu();
  const [list, setList] = useState([]);
  const key = ids.join(',');
  useEffect(() => {
    if (!key) { setList([]); return undefined; }
    let live = true;
    import('./commandList.js').then((m) => { if (live) setList(m.buildCommands({ ids: key.split(','), state: store.getState(), caps, req })); });
    return () => { live = false; };
  }, [key, store, caps, req]);
  useCommands(list, [list]);
}

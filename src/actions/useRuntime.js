import { useRef } from 'react';
import { useDispatch, useStore } from 'react-redux';
import { useToast } from '../ui-kit/Toast/index.jsx';
import { useCapabilities } from '../ui-kit/_core/layers.jsx';
import { useIssueActions } from '../store/useIssueActions.js';
import { useNavigate } from '../router/index.jsx';
import { personaById } from '../personas/index.js';
import { structureNow } from '../store/structure.js';
import { makeHandlers } from './handlers.js';
import { ctxFromState, dataFrom } from './stateCtx.js';

/** Runtime services of the issue menu (one per mounted Runtime): store access, toast, navigation, permissions, dialog and menu state setters. Fields refresh on every render. */
export function useRuntime({ setDialog, closeMenu, setGate, setMore, openSub, extra }) {
  const dispatch = useDispatch();
  const store = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const caps = useCapabilities();
  const { update, remove, gate } = useIssueActions();
  const ref = useRef({ session: new Map() });
  const rt = ref.current;
  const st = store.getState();
  const persona = personaById(st.settings.persona);
  const member = persona.memberId ? st.members.entities[persona.memberId] : null;
  Object.assign(rt, { dispatch, getState: store.getState, toast, nav, update, remove, gate, can: caps.can, entitled: caps.entitled, setDialog, closeMenu, setGate, more: setMore, openSub, extra,
    me: persona.memberId, teamIds: member?.teamIds || [], maxDepth: structureNow().settings.maxSubIssueDepth || 5 });
  rt.handlers = (ids) => makeHandlers(rt, ids);
  /** Fresh menu context from the current store state. */
  rt.buildData = () => dataFrom(store.getState());
  rt.buildCtx = (ids, surface, opts = {}) => ctxFromState(store.getState(), caps, ids, surface, { maxDepth: rt.maxDepth, ...opts });
  return rt;
}

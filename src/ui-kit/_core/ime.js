/** True while an IME is composing (or Safari's out-of-order confirming keydown, keyCode 229). Guard every custom Enter handler with it. */
export const isComposing = (e) => !!(e.nativeEvent?.isComposing ?? e.isComposing) || e.keyCode === 229;

/** Enter that should act: not Shift/IME-confirm. Use for single-line text fields and composers. */
export const isCommitEnter = (e) => e.key === 'Enter' && !isComposing(e);

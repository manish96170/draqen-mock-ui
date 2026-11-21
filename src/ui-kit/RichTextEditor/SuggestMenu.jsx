/** Floating list for slash (/) and mention (@) triggers; keyboard handled by the editor. */
export function SuggestMenu({ state, onPick }) {
  if (!state || !state.items.length) return null;
  return (
    <ul className="dq-rte__suggest" role="listbox" style={{ left: state.x, top: state.y }} aria-label={state.kind === '/' ? 'Commands' : 'Mentions'}>
      {state.items.map((it, i) => (
        <li key={it.id} role="option" aria-selected={i === state.index} className={i === state.index ? 'is-active' : ''}
          onMouseDown={(e) => { e.preventDefault(); onPick(it); }}>{state.kind === '@' ? `@${it.label}` : it.label}</li>
      ))}
    </ul>
  );
}

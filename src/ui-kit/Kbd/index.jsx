import './styles.css';

/** Keyboard hint. Accepts "Mod+K" or "G I"; Mod renders as ⌘ on macOS, Ctrl elsewhere. */
export function Kbd({ keys }) {
  const mac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform);
  return (
    <span className="dq-kbdgroup">
      {String(keys).split(' ').map((chord, i) => (
        <kbd key={i} className="dq-kbd">{chord.replace('Mod+', mac ? '⌘' : 'Ctrl+').replace('Shift+', mac ? '⇧' : 'Shift+').replace('Alt+', mac ? '⌥' : 'Alt+')}</kbd>
      ))}
    </span>
  );
}

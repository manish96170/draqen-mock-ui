import { Chip } from '../Chip/index.jsx';
import './styles.css';

const lum = (hex) => {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
};
/** WCAG contrast ratio of two hex colours. */
export const contrastRatio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

/**
 * Live contrast sample + WCAG verdict (AA needs 4.5:1). Verdict is text and icon, not colour alone.
 * @param {{fg:string, bg:string, sample?:string, labels?:{pass:string, fail:string}}} props
 */
export function ContrastCheck({ fg, bg, sample = 'Sample text', labels = { pass: 'Passes AA', fail: 'Fails AA' } }) {
  const r = contrastRatio(fg, bg);
  const ok = r >= 4.5;
  return (
    <div className="dq-contrast" role="status">
      <span className="dq-contrast__sample" style={{ color: fg, background: bg }}>{sample}</span>
      <Chip tone={ok ? 'success' : 'danger'} icon={ok ? 'check' : 'warning'}>{r.toFixed(2)}:1 · {ok ? labels.pass : labels.fail}</Chip>
    </div>
  );
}

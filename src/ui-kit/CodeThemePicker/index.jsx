import { tokenize } from '../DiffViewer/tokenize.js';
import { Select } from '../Select/index.jsx';
import { Switch } from '../Switch/index.jsx';
import { SettingRow } from '../SettingRow/index.jsx';
import '../DiffViewer/themes.css';
import './styles.css';

const BOTH = ['background', 'diagonal'];
/** `supports` = options a theme declares (F29 9.5): "use theme background" and "diagonal lines" only apply where listed. */
export const LIGHT_THEMES = [{ id: 'draqen-light', label: 'Draqen light', supports: BOTH }, { id: 'draqen-colorblind-light', label: 'Draqen colour-blind safe light', supports: BOTH }, { id: 'github-light', label: 'GitHub light', supports: BOTH }, { id: 'solarized-light', label: 'Solarized light', supports: BOTH }, { id: 'quiet-light', label: 'Quiet light', supports: ['diagonal'] }];
export const DARK_THEMES = [{ id: 'draqen-dark', label: 'Draqen dark', supports: BOTH }, { id: 'draqen-colorblind-dark', label: 'Draqen colour-blind safe dark', supports: BOTH }, { id: 'dracula', label: 'Dracula', supports: BOTH }, { id: 'nord', label: 'Nord', supports: ['background'] }, { id: 'monokai', label: 'Monokai', supports: BOTH }];
const SIZES = Array.from({ length: 11 }, (_, i) => ({ id: String(10 + i), label: `${10 + i} px` }));
const HEIGHTS = [100, 120, 140, 150, 165, 180, 200].map((n) => ({ id: String(n), label: `${n}%` }));
const SAMPLE = ['// retry with back-off', "export async function begin(ctx, id) {", "  const attempt = await ctx.payments.find(id);", "  if (!attempt) throw new Error('missing');", '  return { ...attempt, retries: 3 };', '}'];

function Preview({ theme, mode, diagonal, fontSize, lineHeight, bg }) {
  return (
    <pre className={`dq-ctp__pre dq-ctp__pre--${mode}${bg ? ' dq-ctp__pre--bg' : ''}`} data-code-theme={theme} aria-label={`${theme} preview`} style={{ fontSize, lineHeight: `${lineHeight}%` }}>
      {SAMPLE.map((l, i) => <div key={i} className={`dq-ctp__l${diagonal && i === 3 ? ' dq-ctp__l--del' : ''}`}>{tokenize(l).map((t, k) => <span key={k} className={t.c ? `dq-tok dq-tok--${t.c}` : undefined}>{t.s}</span>)}</div>)}
    </pre>
  );
}

/**
 * Code theme preferences: light and dark theme pickers with live previews, font size, line height, "use theme background" and "diagonal lines"
 * (the last two only where the chosen themes support them).
 * @param {{light:string, dark:string, diagonal:boolean, fontSize?:number, lineHeight?:number, themeBg?:boolean, onChange:(patch:{codeThemeLight?:string, codeThemeDark?:string, diagonalLines?:boolean, codeFontSize?:number, codeLineHeight?:number, codeThemeBg?:boolean})=>void}} props
 */
export function CodeThemePicker({ light, dark, diagonal, fontSize = 12, lineHeight = 165, themeBg = false, onChange }) {
  const sup = (k) => [...LIGHT_THEMES, ...DARK_THEMES].filter((t) => t.id === light || t.id === dark).every((t) => t.supports.includes(k));
  return (
    <div className="dq-ctp">
      <SettingRow label="Light theme" hint="Used when the app theme is light"><Select aria-label="Code theme, light" value={light} options={LIGHT_THEMES} onChange={(v) => onChange({ codeThemeLight: v })} /></SettingRow>
      <Preview theme={light} mode="light" diagonal={diagonal} fontSize={fontSize} lineHeight={lineHeight} bg={themeBg && sup('background')} />
      <SettingRow label="Dark theme" hint="Used when the app theme is dark"><Select aria-label="Code theme, dark" value={dark} options={DARK_THEMES} onChange={(v) => onChange({ codeThemeDark: v })} /></SettingRow>
      <Preview theme={dark} mode="dark" diagonal={diagonal} fontSize={fontSize} lineHeight={lineHeight} bg={themeBg && sup('background')} />
      <SettingRow label="Font size" hint="10 to 20 px"><Select aria-label="Code font size" value={String(fontSize)} options={SIZES} onChange={(v) => onChange({ codeFontSize: Number(v) })} /></SettingRow>
      <SettingRow label="Line height" hint="100 to 200 percent"><Select aria-label="Code line height" value={String(lineHeight)} options={HEIGHTS} onChange={(v) => onChange({ codeLineHeight: Number(v) })} /></SettingRow>
      <SettingRow label="Use theme background" hint={sup('background') ? 'Paint diffs with the theme colour' : 'The chosen theme does not provide a background'}><Switch aria-label="Use theme background" checked={themeBg && sup('background')} disabled={!sup('background')} onChange={(v) => onChange({ codeThemeBg: v })} /></SettingRow>
      <SettingRow label="Diagonal lines" hint={sup('diagonal') ? 'Hatch removed lines and empty split cells so they do not rely on colour' : 'The chosen theme does not support diagonal lines'}><Switch aria-label="Diagonal lines" checked={diagonal && sup('diagonal')} disabled={!sup('diagonal')} onChange={(v) => onChange({ diagonalLines: v })} /></SettingRow>
    </div>
  );
}

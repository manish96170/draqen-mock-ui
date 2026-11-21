import { useSelector } from 'react-redux';
import { usePrefs } from './usePrefs.js';

/** Code theme for diffs: the user's light or dark pick, following the effective app theme (including "system"). */
export function useCodeTheme() {
  const [prefs] = usePrefs();
  const theme = useSelector((s) => s.settings.theme);
  const dark = prefs.themeMode === 'system' ? typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches : theme === 'dark';
  return { theme: dark ? prefs.codeThemeDark : prefs.codeThemeLight, diagonal: !!prefs.diagonalLines, dark, fontSize: prefs.codeFontSize, lineHeight: prefs.codeLineHeight, themeBg: !!prefs.codeThemeBg };
}

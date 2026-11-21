import { useState } from 'react';
import { CodeThemePicker } from './index.jsx';

export const Default = () => {
  const [v, setV] = useState({ codeThemeLight: 'github-light', codeThemeDark: 'dracula', diagonalLines: true, codeFontSize: 13, codeLineHeight: 150, codeThemeBg: true });
  return <CodeThemePicker light={v.codeThemeLight} dark={v.codeThemeDark} diagonal={v.diagonalLines} fontSize={v.codeFontSize} lineHeight={v.codeLineHeight} themeBg={v.codeThemeBg} onChange={(p) => setV({ ...v, ...p })} />;
};
export const ThemeWithoutBackground = () => <CodeThemePicker light="quiet-light" dark="nord" diagonal themeBg onChange={() => {}} />;

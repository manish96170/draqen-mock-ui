import React from 'react';
import { useLadleContext, ThemeState } from '@ladle/react';
import '../src/tokens/tokens.css';
import '../src/ui-kit/all.css';
import { UiKitRoot } from '../src/ui-kit/UiKitRoot';

export const Provider = ({ children }) => {
  const { globalState } = useLadleContext();
  const dark = globalState.theme === ThemeState.Dark;
  return (
    <UiKitRoot theme={dark ? 'dark' : 'light'} style={{ padding: 16, minHeight: '100vh' }}>
      {children}
    </UiKitRoot>
  );
};

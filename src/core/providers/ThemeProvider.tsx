import React from 'react';
import {ThemeContext} from '@shared/contexts/ThemeContext';
import {receiverColors} from '@shared/theme';

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <ThemeContext.Provider value={receiverColors}>{children}</ThemeContext.Provider>
  );
}

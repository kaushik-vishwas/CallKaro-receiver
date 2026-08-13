import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {LanguageBootstrap} from '@shared/i18n/LanguageBootstrap';
import {ReduxProvider} from './ReduxProvider';
import {ThemeProvider} from './ThemeProvider';
import {NavigationProvider} from './NavigationProvider';

export function AppProviders({
  children,
}: {
  children?: React.ReactNode;
}): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ReduxProvider>
        <LanguageBootstrap>
          <ThemeProvider>
            <NavigationProvider>{children}</NavigationProvider>
          </ThemeProvider>
        </LanguageBootstrap>
      </ReduxProvider>
    </SafeAreaProvider>
  );
}

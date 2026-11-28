import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {LanguageBootstrap} from '@shared/i18n/LanguageBootstrap';
import {ReduxProvider} from './ReduxProvider';
import {ThemeProvider} from './ThemeProvider';
import {NavigationProvider} from './NavigationProvider';
import {PopupHost} from '@shared/components/MessagePopup';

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
            <>
              <NavigationProvider>{children}</NavigationProvider>
              <PopupHost />
            </>
          </ThemeProvider>
        </LanguageBootstrap>
      </ReduxProvider>
    </SafeAreaProvider>
  );
}

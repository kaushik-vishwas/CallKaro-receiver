import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {RootNavigator} from '../navigation/RootNavigator';
import {flushPendingIncomingCall, navigationRef} from '../navigation/navigationRef';

export function NavigationProvider({
  children,
}: {
  children?: React.ReactNode;
}): React.JSX.Element {
  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => {
        flushPendingIncomingCall();
      }}>
      {children ?? <RootNavigator />}
    </NavigationContainer>
  );
}

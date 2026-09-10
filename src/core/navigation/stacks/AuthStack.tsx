import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '../routeNames';
import {AuthStackParamList} from '../types';
import {
  AccountTransitionScreen,
  LoginScreen,
  SelectLanguageScreen,
  SplashScreen,
  UpdatePasswordScreen,
} from '@features/authentication/screens';
import {useAppSelector} from '@state/types';
import {GuestAuthEntry, guestAuthStackKey} from '../guestAuthEntry';

const Stack = createNativeStackNavigator<AuthStackParamList>();

type AuthStackProps = {
  guestEntry?: GuestAuthEntry;
};

export function AuthStack({
  guestEntry = ROUTE_NAMES.SELECT_LANGUAGE,
}: AuthStackProps): React.JSX.Element {
  const token = useAppSelector(state => state.authentication.token);
  const mustChangePassword = useAppSelector(
    state => state.authentication.mustChangePassword,
  );
  const entryReady = useAppSelector(state => state.authentication.entryReady);

  let initial: keyof AuthStackParamList = guestEntry;
  let stackKey = guestAuthStackKey(guestEntry);

  if (token && mustChangePassword) {
    initial = ROUTE_NAMES.UPDATE_PASSWORD;
    stackKey = 'authed-password';
  } else if (token && !entryReady) {
    initial = ROUTE_NAMES.ACCOUNT_TRANSITION;
    stackKey = 'authed-transition';
  }

  return (
    <Stack.Navigator
      key={stackKey}
      screenOptions={{headerShown: false, animation: 'fade'}}
      initialRouteName={initial}>
      <Stack.Screen
        name={ROUTE_NAMES.SELECT_LANGUAGE}
        component={SelectLanguageScreen}
      />
      <Stack.Screen name={ROUTE_NAMES.LOGIN} component={LoginScreen} />
      <Stack.Screen name={ROUTE_NAMES.SPLASH} component={SplashScreen} />
      <Stack.Screen
        name={ROUTE_NAMES.UPDATE_PASSWORD}
        component={UpdatePasswordScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.ACCOUNT_TRANSITION}
        component={AccountTransitionScreen}
      />
    </Stack.Navigator>
  );
}

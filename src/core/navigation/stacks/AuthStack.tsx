import React, {useEffect, useState} from 'react';
import {ActivityIndicator, View} from 'react-native';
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
import {STORAGE_KEYS, storageService} from '@services/storage';
import {useAppSelector} from '@state/types';
import {receiverColors} from '@shared/theme';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack(): React.JSX.Element {
  const token = useAppSelector(state => state.authentication.token);
  const mustChangePassword = useAppSelector(
    state => state.authentication.mustChangePassword,
  );
  const [languageReady, setLanguageReady] = useState<boolean | null>(null);

  useEffect(() => {
    storageService.getItem(STORAGE_KEYS.LANGUAGE_SELECTED).then(value => {
      setLanguageReady(value === '1');
    });
  }, []);

  if (languageReady === null) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <ActivityIndicator size="large" color={receiverColors.primary} />
      </View>
    );
  }

  let initial: keyof AuthStackParamList = ROUTE_NAMES.SPLASH;
  if (token && mustChangePassword) {
    initial = ROUTE_NAMES.UPDATE_PASSWORD;
  } else if (token) {
    initial = ROUTE_NAMES.ACCOUNT_TRANSITION;
  } else if (languageReady) {
    initial = ROUTE_NAMES.LOGIN;
  } else {
    initial = ROUTE_NAMES.SELECT_LANGUAGE;
  }

  // Stable key — remounting this stack after login caused blank screens.
  return (
    <Stack.Navigator
      screenOptions={{headerShown: false, animation: 'fade'}}
      initialRouteName={initial}>
      <Stack.Screen name={ROUTE_NAMES.SPLASH} component={SplashScreen} />
      <Stack.Screen
        name={ROUTE_NAMES.SELECT_LANGUAGE}
        component={SelectLanguageScreen}
      />
      <Stack.Screen name={ROUTE_NAMES.LOGIN} component={LoginScreen} />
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

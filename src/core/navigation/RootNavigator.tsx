import React, {useEffect} from 'react';
import {ActivityIndicator, View} from 'react-native';
import {CommonActions} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '@state/types';
import {
  completeEntry,
  loadStoredSession,
} from '@features/authentication/store/authentication.slice';
import {ROUTE_NAMES} from './routeNames';
import {RootStackParamList} from './types';
import {AuthStack} from './stacks/AuthStack';
import {MainStack} from './stacks/MainStack';
import {navigationRef} from './navigationRef';
import {receiverColors} from '@shared/theme';
import {NotificationsRealtimeBridge} from '@features/notifications';
import {CallIncomingBridge} from '@features/video-calling';
import {useOngoingCallNotificationOpen} from '@features/video-calling/hooks/useOngoingCallNotificationOpen';

const Stack = createNativeStackNavigator<RootStackParamList>();

function resetTo(routeName: keyof RootStackParamList) {
  if (!navigationRef.isReady()) {
    return;
  }
  const state = navigationRef.getRootState();
  const current = state?.routes?.[state.index ?? 0]?.name;
  if (current === routeName) {
    return;
  }
  navigationRef.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{name: routeName}],
    }),
  );
}

export function RootNavigator(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const token = useAppSelector(state => state.authentication.token);
  const mustChangePassword = useAppSelector(
    state => state.authentication.mustChangePassword,
  );
  const entryReady = useAppSelector(state => state.authentication.entryReady);
  const status = useAppSelector(state => state.authentication.status);
  const [bootstrapped, setBootstrapped] = React.useState(false);

  useOngoingCallNotificationOpen();

  useEffect(() => {
    dispatch(loadStoredSession()).finally(() => setBootstrapped(true));
  }, [dispatch]);

  // Safety net: unlock home if transition screen never finishes.
  useEffect(() => {
    if (!token || mustChangePassword || entryReady) {
      return;
    }
    const timer = setTimeout(() => {
      dispatch(completeEntry());
    }, 2200);
    return () => clearTimeout(timer);
  }, [token, mustChangePassword, entryReady, dispatch]);

  const showMain = Boolean(token) && !mustChangePassword && entryReady;

  // Keep Auth + Main screens always mounted; reset route instead of remounting.
  // Remounting / conditional screens caused a blank screen after login on Android.
  useEffect(() => {
    if (!bootstrapped) {
      return;
    }
    const timer = setTimeout(() => {
      resetTo(showMain ? ROUTE_NAMES.MAIN_STACK : ROUTE_NAMES.AUTH_STACK);
    }, 0);
    return () => clearTimeout(timer);
  }, [showMain, bootstrapped]);

  if (!bootstrapped && status === 'idle') {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <ActivityIndicator size="large" color={receiverColors.primary} />
      </View>
    );
  }

  return (
    <>
      {showMain ? <NotificationsRealtimeBridge /> : null}
      {showMain ? <CallIncomingBridge /> : null}
      <Stack.Navigator
        screenOptions={{headerShown: false, animation: 'fade'}}
        initialRouteName={
          showMain ? ROUTE_NAMES.MAIN_STACK : ROUTE_NAMES.AUTH_STACK
        }>
        <Stack.Screen name={ROUTE_NAMES.AUTH_STACK} component={AuthStack} />
        <Stack.Screen name={ROUTE_NAMES.MAIN_STACK} component={MainStack} />
      </Stack.Navigator>
    </>
  );
}

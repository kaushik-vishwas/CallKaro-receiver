import React, {useEffect} from 'react';
import {CommonActions} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '@state/types';
import {
  completeEntry,
  loadStoredSession,
} from '@features/authentication/store/authentication.slice';
import {STORAGE_KEYS} from '@shared/constants';
import {storageService} from '@services/storage';
import {SplashView} from '@features/authentication/components/SplashView';
import {NotificationsRealtimeBridge} from '@features/notifications';
import {CallIncomingBridge} from '@features/video-calling';
import {MissedCallBridge} from '@features/calls/components/MissedCallBridge';
import {useOngoingCallNotificationOpen} from '@features/video-calling/hooks/useOngoingCallNotificationOpen';
import {ROUTE_NAMES} from './routeNames';
import {RootStackParamList} from './types';
import {AuthStack} from './stacks/AuthStack';
import {MainStack} from './stacks/MainStack';
import {navigationRef} from './navigationRef';
import {
  getGuestAuthEntry,
  GuestAuthEntry,
  setGuestAuthEntry,
} from './guestAuthEntry';

const Stack = createNativeStackNavigator<RootStackParamList>();
const SPLASH_MS = 1800;
const ONBOARDING_VERSION = '3';

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function resolveGuestEntry(): Promise<GuestAuthEntry> {
  const onboardingVersion = await storageService.getItem(
    STORAGE_KEYS.ONBOARDING_VERSION,
  );
  if (onboardingVersion !== ONBOARDING_VERSION) {
    await storageService.removeItem(STORAGE_KEYS.LANGUAGE_SELECTED);
    await storageService.setItem(
      STORAGE_KEYS.ONBOARDING_VERSION,
      ONBOARDING_VERSION,
    );
  }

  const languageSelected = await storageService.getItem(
    STORAGE_KEYS.LANGUAGE_SELECTED,
  );
  const route =
    languageSelected === '1'
      ? ROUTE_NAMES.LOGIN
      : ROUTE_NAMES.SELECT_LANGUAGE;
  setGuestAuthEntry(route);
  return route;
}

function resetToMain() {
  if (!navigationRef.isReady()) {
    return;
  }
  const state = navigationRef.getRootState();
  const current = state?.routes?.[state.index ?? 0]?.name;
  if (current === ROUTE_NAMES.MAIN_STACK) {
    return;
  }
  navigationRef.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{name: ROUTE_NAMES.MAIN_STACK}],
    }),
  );
}

function resetToAuthNested(screen: string) {
  if (!navigationRef.isReady()) {
    return;
  }
  navigationRef.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [
        {
          name: ROUTE_NAMES.AUTH_STACK,
          state: {
            index: 0,
            routes: [{name: screen}],
          },
        },
      ],
    }),
  );
}

/**
 * Cold start / logout gate + post-login Account Transition.
 */
export function RootNavigator(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const token = useAppSelector(state => state.authentication.token);
  const mustChangePassword = useAppSelector(
    state => state.authentication.mustChangePassword,
  );
  const entryReady = useAppSelector(state => state.authentication.entryReady);
  const [phase, setPhase] = React.useState<'splash' | 'ready'>('splash');
  const [authEpoch, setAuthEpoch] = React.useState(0);
  const [guestEntry, setGuestEntry] = React.useState<GuestAuthEntry>(
    ROUTE_NAMES.SELECT_LANGUAGE,
  );
  const prevShowMain = React.useRef(false);

  useOngoingCallNotificationOpen();

  useEffect(() => {
    let cancelled = false;
    const startedAt = Date.now();

    (async () => {
      await dispatch(loadStoredSession());
      const entry = await resolveGuestEntry();
      await sleep(Math.max(0, SPLASH_MS - (Date.now() - startedAt)));
      if (!cancelled) {
        setGuestEntry(entry);
        setPhase('ready');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // Safety net if transition never completes.
  useEffect(() => {
    if (!token || mustChangePassword || entryReady) {
      return;
    }
    const timer = setTimeout(() => {
      dispatch(completeEntry());
    }, 2800);
    return () => clearTimeout(timer);
  }, [token, mustChangePassword, entryReady, dispatch]);

  const showMain = Boolean(token) && !mustChangePassword && entryReady;
  const showTransition =
    Boolean(token) && !mustChangePassword && !entryReady;
  const showUpdatePassword = Boolean(token) && mustChangePassword;

  useEffect(() => {
    if (phase !== 'ready') {
      return;
    }

    if (showMain) {
      prevShowMain.current = true;
      const timer = setTimeout(() => resetToMain(), 0);
      return () => clearTimeout(timer);
    }

    if (prevShowMain.current) {
      prevShowMain.current = false;
      setPhase('splash');
      const startedAt = Date.now();
      void (async () => {
        const entry = await resolveGuestEntry();
        await sleep(Math.max(0, SPLASH_MS - (Date.now() - startedAt)));
        setGuestEntry(entry);
        setAuthEpoch(value => value + 1);
        setPhase('ready');
      })();
      return;
    }

    const timer = setTimeout(() => {
      if (showUpdatePassword) {
        resetToAuthNested(ROUTE_NAMES.UPDATE_PASSWORD);
        return;
      }
      if (showTransition) {
        // Critical: keep "Taking you to the Account" after login.
        resetToAuthNested(ROUTE_NAMES.ACCOUNT_TRANSITION);
        return;
      }
      // Fully logged out — Language / Login only.
      resetToAuthNested(guestEntry ?? getGuestAuthEntry());
    }, 0);
    return () => clearTimeout(timer);
  }, [
    showMain,
    showTransition,
    showUpdatePassword,
    phase,
    guestEntry,
  ]);

  if (phase === 'splash') {
    return <SplashView />;
  }

  return (
    <>
      {showMain ? <NotificationsRealtimeBridge /> : null}
      {showMain ? <CallIncomingBridge /> : null}
      {showMain ? <MissedCallBridge /> : null}
      <Stack.Navigator
        key={showMain ? 'root-main' : `root-auth-${authEpoch}`}
        screenOptions={{headerShown: false, animation: 'fade'}}
        initialRouteName={
          showMain ? ROUTE_NAMES.MAIN_STACK : ROUTE_NAMES.AUTH_STACK
        }>
        <Stack.Screen name={ROUTE_NAMES.AUTH_STACK}>
          {() => <AuthStack guestEntry={guestEntry} />}
        </Stack.Screen>
        <Stack.Screen name={ROUTE_NAMES.MAIN_STACK} component={MainStack} />
      </Stack.Navigator>
    </>
  );
}

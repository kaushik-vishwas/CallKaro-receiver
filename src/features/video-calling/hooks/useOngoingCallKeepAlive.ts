import {useEffect, useRef} from 'react';
import {AppState, type AppStateStatus} from 'react-native';
import {activateKeepAwakeAsync, deactivateKeepAwake} from 'expo-keep-awake';
import {
  clearOngoingCallNotification,
  showOngoingCallNotification,
} from '../utils/ongoingCallNotification';

const KEEP_AWAKE_TAG = 'callkaro-receiver-ongoing-call';

export function useOngoingCallKeepAlive(opts: {
  enabled: boolean;
  callId: string;
  peerName: string;
}): void {
  const {enabled, callId, peerName} = opts;
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    if (!enabled || !callId) {
      void clearOngoingCallNotification();
      deactivateKeepAwake(KEEP_AWAKE_TAG);
      return;
    }

    void activateKeepAwakeAsync(KEEP_AWAKE_TAG);

    const syncForState = (state: AppStateStatus) => {
      if (state === 'background' || state === 'inactive') {
        void showOngoingCallNotification({callId, peerName});
      } else if (state === 'active') {
        void clearOngoingCallNotification();
      }
    };

    syncForState(AppState.currentState);

    const sub = AppState.addEventListener('change', next => {
      appStateRef.current = next;
      syncForState(next);
    });

    return () => {
      sub.remove();
      deactivateKeepAwake(KEEP_AWAKE_TAG);
      void clearOngoingCallNotification();
    };
  }, [enabled, callId, peerName]);
}

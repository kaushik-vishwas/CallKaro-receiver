import {useEffect} from 'react';
import * as Notifications from 'expo-notifications';
import {CommonActions} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {navigationRef} from '@app/navigation/navigationRef';
import {isOngoingCallNotificationData} from '../utils/ongoingCallNotification';

function openVideoCall(callId: string) {
  if (!navigationRef.isReady() || !callId) {
    return;
  }
  navigationRef.dispatch(
    CommonActions.navigate({
      name: ROUTE_NAMES.MAIN_STACK,
      params: {
        screen: ROUTE_NAMES.VIDEO_CALL,
        params: {callId},
      },
    }),
  );
}

export function useOngoingCallNotificationOpen(): void {
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(
      response => {
        const data = response.notification.request.content.data;
        if (isOngoingCallNotificationData(data)) {
          openVideoCall(data.callId);
        }
      },
    );

    void Notifications.getLastNotificationResponseAsync().then(last => {
      const data = last?.notification.request.content.data;
      if (isOngoingCallNotificationData(data)) {
        openVideoCall(data.callId);
      }
    });

    return () => sub.remove();
  }, []);
}

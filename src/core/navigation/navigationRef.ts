import {createNavigationContainerRef} from '@react-navigation/native';
import {ROUTE_NAMES} from './routeNames';
import {RootStackParamList} from './types';

export const navigationRef =
  createNavigationContainerRef<RootStackParamList>();

let pendingIncomingCallId: string | null = null;
let pendingVideoCallId: string | null = null;

export function navigateIncomingCall(callId: string) {
  if (!callId) {
    return;
  }
  if (!navigationRef.isReady()) {
    pendingIncomingCallId = callId;
    return;
  }
  pendingIncomingCallId = null;
  // Nested navigate into MainStack → IncomingCall
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (navigationRef as any).navigate(ROUTE_NAMES.MAIN_STACK, {
    screen: ROUTE_NAMES.INCOMING_CALL,
    params: {callId},
  });
}

/** For auto-callback: receiver is dialing out — open in-call UI, wait for caller pickup. */
export function navigateVideoCall(callId: string) {
  if (!callId) {
    return;
  }
  if (!navigationRef.isReady()) {
    pendingVideoCallId = callId;
    return;
  }
  pendingVideoCallId = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (navigationRef as any).navigate(ROUTE_NAMES.MAIN_STACK, {
    screen: ROUTE_NAMES.VIDEO_CALL,
    params: {callId},
  });
}

/** Call when the navigation container becomes ready. */
export function flushPendingIncomingCall() {
  if (pendingIncomingCallId && navigationRef.isReady()) {
    const id = pendingIncomingCallId;
    pendingIncomingCallId = null;
    navigateIncomingCall(id);
  }
  if (pendingVideoCallId && navigationRef.isReady()) {
    const id = pendingVideoCallId;
    pendingVideoCallId = null;
    navigateVideoCall(id);
  }
}

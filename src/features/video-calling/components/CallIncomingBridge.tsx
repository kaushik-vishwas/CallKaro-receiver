import React, {useEffect, useRef} from 'react';
import {useAppSelector} from '@state/types';
import {
  flushPendingIncomingCall,
  navigateIncomingCall,
  navigateVideoCall,
} from '@app/navigation/navigationRef';
import {videoCallingService} from '../services/videoCalling.service';

function isCallbackPayload(row: Record<string, unknown>): boolean {
  if (row.isCallback === true) {
    return true;
  }
  const payload = row.providerPayload;
  if (payload && typeof payload === 'object') {
    return (payload as {isCallback?: boolean}).isCallback === true;
  }
  return false;
}

/**
 * Listens for incoming calls while the receiver is logged in.
 * Auto-callback rings open VideoCall (outbound) so the caller is the one who picks up.
 */
export function CallIncomingBridge(): null {
  const token = useAppSelector(state => state.authentication.token);
  const handlingRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const openCall = (callId: string, isCallback: boolean) => {
      if (!callId || handlingRef.current === callId) {
        return;
      }
      handlingRef.current = callId;
      if (isCallback) {
        navigateVideoCall(callId);
      } else {
        navigateIncomingCall(callId);
      }
      setTimeout(() => {
        if (handlingRef.current === callId) {
          handlingRef.current = null;
        }
      }, 4000);
    };

    (async () => {
      try {
        await videoCallingService.connect();
        flushPendingIncomingCall();
        unsubscribe = await videoCallingService.onEvent(
          'call:incoming',
          (raw: unknown) => {
            if (!active || !raw || typeof raw !== 'object') {
              return;
            }
            const row = raw as Record<string, unknown>;
            const callId = String(row.id || '');
            if (String(row.status) !== 'ringing') {
              return;
            }
            openCall(callId, isCallbackPayload(row));
          },
        );
      } catch {
        // socket may reconnect later
      }

      const pollActive = async () => {
        if (!active) {
          return;
        }
        try {
          const call = await videoCallingService.getActive();
          if (call && call.status === 'ringing') {
            const isCallback = Boolean(
              (call.providerPayload as {isCallback?: boolean} | undefined)
                ?.isCallback,
            );
            openCall(call.id, isCallback);
          }
        } catch {
          /* ignore */
        }
      };

      void pollActive();
      pollTimer = setInterval(pollActive, 8000);
    })();

    return () => {
      active = false;
      unsubscribe?.();
      if (pollTimer) {
        clearInterval(pollTimer);
      }
    };
  }, [token]);

  return null;
}

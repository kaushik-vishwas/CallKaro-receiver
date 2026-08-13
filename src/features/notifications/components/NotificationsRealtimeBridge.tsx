import React, {useEffect} from 'react';
import {useAppDispatch, useAppSelector} from '@state/types';
import {
  loadNotifications,
  prependNotification,
} from '../store/notifications.slice';
import {notificationsService} from '../services/notifications.service';

/**
 * Keeps the notifications inbox synced while the receiver is logged in.
 */
export function NotificationsRealtimeBridge(): null {
  const dispatch = useAppDispatch();
  const token = useAppSelector(state => state.authentication.token);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;

    dispatch(loadNotifications());

    (async () => {
      try {
        await notificationsService.connect();
        unsubscribe = await notificationsService.onNew(item => {
          if (active) {
            dispatch(prependNotification(item));
          }
        });
      } catch {
        // REST still works when socket is unavailable
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [dispatch, token]);

  return null;
}

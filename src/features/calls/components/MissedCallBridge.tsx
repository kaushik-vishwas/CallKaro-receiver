import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AppState} from 'react-native';
import {useAppSelector} from '@state/types';
import {chatService} from '@features/chat/services/chat.service';
import {videoCallingService} from '@features/video-calling';
import {
  callQueueService,
  QueueCaller,
} from '../services/callQueue.service';
import {MissedCallPopup} from './MissedCallPopup';

const AUTO_CALL_SECONDS = 5;

function mapQueueEntry(entry: Record<string, unknown>): QueueCaller | null {
  const id = String(entry.id || '');
  if (!id) {
    return null;
  }
  return {
    id,
    callerId: String(entry.callerId || ''),
    name: String(entry.name || 'Caller'),
    avatarUrl: String(entry.avatarUrl || ''),
    isVip: Boolean(entry.isVip),
    level: Number(entry.level || 1),
    waitedLabel: String(entry.waitedLabel || 'Waited just now'),
    rank: Number(entry.rank || 0),
    reason: entry.reason ? String(entry.reason) : undefined,
    status: String(entry.status || 'waiting'),
    callId: entry.callId ? String(entry.callId) : null,
    createdAt: entry.createdAt ? String(entry.createdAt) : undefined,
  };
}

/**
 * Shows the missed-call popup when a caller joins the callback queue
 * and counts down before the backend auto-callback dials them back.
 */
export function MissedCallBridge(): React.JSX.Element {
  const token = useAppSelector(state => state.authentication.token);
  const isOnline = useAppSelector(
    state => state.authentication.user?.isOnline,
  );
  const [caller, setCaller] = useState<QueueCaller | null>(null);
  const [calling, setCalling] = useState(false);
  const [autoCallingSec, setAutoCallingSec] = useState<number | null>(null);
  const dismissedRef = useRef<Set<string>>(new Set());
  const countdownEntryRef = useRef<string | null>(null);

  const hidePopup = useCallback(() => {
    setCaller(null);
    setCalling(false);
    setAutoCallingSec(null);
    countdownEntryRef.current = null;
  }, []);

  const showEntry = useCallback(
    (entry: QueueCaller, mode: 'waiting' | 'calling') => {
      if (
        dismissedRef.current.has(entry.id) ||
        dismissedRef.current.has(`caller:${entry.callerId}`)
      ) {
        return;
      }
      setCaller(entry);
      setCalling(mode === 'calling');
      if (mode === 'waiting' && countdownEntryRef.current !== entry.id) {
        countdownEntryRef.current = entry.id;
        setAutoCallingSec(AUTO_CALL_SECONDS);
      }
      if (mode === 'calling') {
        setAutoCallingSec(0);
      }
    },
    [],
  );

  const checkQueue = useCallback(async () => {
    try {
      const result = await callQueueService.list(5);
      const next =
        result.items.find(item => item.status === 'calling') ||
        result.items.find(item => item.status === 'waiting') ||
        null;
      if (!next) {
        hidePopup();
        return;
      }
      showEntry(next, next.status === 'calling' ? 'calling' : 'waiting');
    } catch {
      /* ignore */
    }
  }, [hidePopup, showEntry]);

  const onCancel = useCallback(() => {
    if (caller?.id) {
      dismissedRef.current.add(caller.id);
    }
    if (caller?.callerId) {
      dismissedRef.current.add(`caller:${caller.callerId}`);
    }
    hidePopup();
  }, [caller?.callerId, caller?.id, hidePopup]);

  useEffect(() => {
    if (!token) {
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;

    const handleQueueUpdate = (raw: unknown) => {
      if (!active || !raw || typeof raw !== 'object') {
        return;
      }
      const payload = raw as Record<string, unknown>;
      const type = String(payload.type || '');
      const entryId = String(payload.entryId || '');

      if (type === 'joined') {
        const entry = payload.entry;
        if (entry && typeof entry === 'object') {
          const mapped = mapQueueEntry(entry as Record<string, unknown>);
          if (mapped) {
            showEntry(mapped, 'waiting');
          }
        } else {
          void checkQueue();
        }
        return;
      }

      if (type === 'calling') {
        const entry = payload.entry;
        if (entry && typeof entry === 'object') {
          const mapped = mapQueueEntry(entry as Record<string, unknown>);
          if (mapped) {
            showEntry(mapped, 'calling');
          }
        } else if (entryId && caller?.id === entryId) {
          setCalling(true);
          setAutoCallingSec(0);
        } else {
          void checkQueue();
        }
        return;
      }

      if (type === 'left' || type === 'fulfilled') {
        if (entryId && caller?.id === entryId) {
          hidePopup();
        }
        dismissedRef.current.delete(entryId);
      }
    };

    (async () => {
      try {
        await chatService.connect();
        unsubscribe = await chatService.onEvent('queue:update', handleQueueUpdate);
        if (active) {
          await checkQueue();
        }
      } catch {
        /* REST poll fallback */
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [token, caller?.id, checkQueue, hidePopup, showEntry]);

  useEffect(() => {
    if (!token || !isOnline) {
      return;
    }
    void checkQueue();
  }, [token, isOnline, checkQueue]);

  useEffect(() => {
    if (!token) {
      return;
    }
    let active = true;
    let unsubs: Array<() => void> = [];

    (async () => {
      try {
        await videoCallingService.connect();
        for (const event of ['call:ended', 'call:missed', 'call:rejected']) {
          const off = await videoCallingService.onEvent(event, (raw: unknown) => {
            if (!active) {
              return;
            }
            if (
              event === 'call:missed' &&
              raw &&
              typeof raw === 'object'
            ) {
              const row = raw as Record<string, unknown>;
              const callerRow = row.caller as Record<string, unknown> | undefined;
              if (callerRow) {
                const mapped: QueueCaller = {
                  id: `pending-${String(row.id || Date.now())}`,
                  callerId: String(row.callerId || ''),
                  name: String(callerRow.name || 'Caller'),
                  avatarUrl: String(callerRow.avatarUrl || ''),
                  isVip: Boolean(callerRow.isVip || row.isVipRate),
                  level: Number(callerRow.level || 1),
                  waitedLabel: 'Waited just now',
                  rank: 1,
                  status: 'waiting',
                  callId: null,
                  createdAt: String(
                    row.endedAt || row.startedAt || new Date().toISOString(),
                  ),
                  age:
                    callerRow.age != null ? Number(callerRow.age) : null,
                };
                showEntry(mapped, 'waiting');
              }
            }
            setTimeout(() => {
              void checkQueue();
            }, 500);
          });
          unsubs.push(off);
        }
      } catch {
        /* ignore */
      }
    })();

    return () => {
      active = false;
      unsubs.forEach(off => off());
    };
  }, [token, checkQueue, showEntry]);

  useEffect(() => {
    if (!token) {
      return;
    }
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        void checkQueue();
      }
    });
    return () => sub.remove();
  }, [token, checkQueue]);

  useEffect(() => {
    if (!caller || calling || autoCallingSec == null) {
      return;
    }
    if (autoCallingSec <= 0) {
      return;
    }
    const id = setInterval(() => {
      setAutoCallingSec(prev => {
        if (prev == null || prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [caller, calling, autoCallingSec]);

  useEffect(() => {
    if (!calling || !caller?.callId) {
      return;
    }
    hidePopup();
  }, [calling, caller?.callId, hidePopup]);

  return (
    <MissedCallPopup
      visible={Boolean(caller)}
      caller={caller}
      autoCallingSec={autoCallingSec}
      calling={calling}
      onCancel={onCancel}
    />
  );
}

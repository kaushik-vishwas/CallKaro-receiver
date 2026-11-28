import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ActivityIndicator, StatusBar, StyleSheet, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {MainStackParamList} from '@app/navigation/types';
import {chatService} from '@features/chat/services/chat.service';
import {useScreenInsets} from '@shared/hooks';
import {MockVideoStage} from '../components/MockVideoStage';
import {GiftReceivedOverlay} from '../components/GiftReceivedOverlay';
import {StreamCallStage} from '../components/StreamCallStage';
import {getVideoCallProvider} from '../providers/videoCallProvider';
import {useOngoingCallKeepAlive} from '../hooks/useOngoingCallKeepAlive';
import {videoCallingService} from '../services/videoCalling.service';
import {CallGift, CallSession} from '../types/videoCalling.types';
import {formatCallTimer} from '../utils/formatCallTimer';
import {estimateLiveEarningsInr} from '../utils/liveEarnings';
import {stopCallRingtone} from '../utils/callRingtone';

type Route = RouteProp<MainStackParamList, typeof ROUTE_NAMES.VIDEO_CALL>;
type Nav = NativeStackNavigationProp<MainStackParamList>;

const TERMINAL = new Set([
  'ended',
  'rejected',
  'missed',
  'busy',
  'failed',
]);

export function VideoCallScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const callId = route.params?.callId;

  const [session, setSession] = useState<CallSession | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [liveVideo, setLiveVideo] = useState(false);
  const [receivedGift, setReceivedGift] = useState<CallGift | null>(null);
  const endingRef = useRef(false);
  const connectedAtRef = useRef<number | null>(null);
  const hadConnectedRef = useRef(false);

  const leave = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTE_NAMES.MAIN_TABS);
    }
  }, [navigation]);

  const goRecap = useCallback(
    (ended: CallSession) => {
      videoCallingService.leaveMedia().catch(() => undefined);
      navigation.replace(ROUTE_NAMES.CALL_RECAP, {
        callId: ended.id,
        session: ended,
      });
    },
    [navigation],
  );

  const applySession = useCallback(
    (next: CallSession) => {
      setSession(next);
      if (next.connectedAt || next.status === 'connected') {
        hadConnectedRef.current = true;
      }
      if (next.connectedAt && !connectedAtRef.current) {
        connectedAtRef.current = new Date(next.connectedAt).getTime();
      }
      if (TERMINAL.has(next.status)) {
        if (
          next.status === 'ended' &&
          (hadConnectedRef.current ||
            next.durationSeconds > 0 ||
            next.receiverCoinsCredited ||
            next.billedMinutes > 0)
        ) {
          goRecap(next);
          return;
        }
        videoCallingService.leaveMedia().catch(() => undefined);
        setTimeout(leave, 800);
      }
    },
    [goRecap, leave],
  );

  useEffect(() => {
    let active = true;
    let unsubs: Array<() => void> = [];

    (async () => {
      try {
        stopCallRingtone();
        setLoading(true);
        const call = await videoCallingService.get(callId);
        if (!active) {
          return;
        }
        applySession(call);
        const media = await videoCallingService.joinMedia(call);
        stopCallRingtone();
        if (active) {
          setLiveVideo(!media.isMock);
          // Accepted call — publish camera + mic; kill any leftover ring.
          void getVideoCallProvider().setCameraEnabled?.(true);
          void getVideoCallProvider().setMicrophoneEnabled?.(true);
          try {
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            const {callManager} = require('@stream-io/video-react-native-sdk');
            callManager?.speaker?.setMute?.(false);
            callManager?.speaker?.setForceSpeakerphoneOn?.(true);
          } catch {
            /* optional */
          }
        }
        await videoCallingService.connect();

        for (const event of [
          'call:ended',
          'call:connected',
          'call:rejected',
          'call:missed',
          'call:gift',
        ] as const) {
          const off = await videoCallingService.onEvent(event, (raw: unknown) => {
            if (!active || !raw || typeof raw !== 'object') {
              return;
            }
            const row = raw as Record<string, unknown>;
            if (event === 'call:gift') {
              const callRow =
                (row.call as Record<string, unknown>) ||
                (row as Record<string, unknown>);
              if (String(callRow.id || row.id) !== callId) {
                return;
              }
              applySession(videoCallingService.mapWire(callRow));
              if (row.gift && typeof row.gift === 'object') {
                const gift = row.gift as Record<string, unknown>;
                setReceivedGift({
                  id: String(gift.id || `${Date.now()}`),
                  giftId: String(gift.giftId || ''),
                  name: String(gift.name || 'Gift'),
                  emoji: String(gift.emoji || '🎁'),
                  category: String(gift.category || ''),
                  coins: Number(gift.coins || 0),
                  receiverInr: Number(gift.receiverInr || 0),
                  quantity: Number(gift.quantity || 1),
                  mediaUrl: gift.mediaUrl ? String(gift.mediaUrl) : null,
                  sentAt: gift.sentAt ? String(gift.sentAt) : undefined,
                });
              }
              return;
            }
            if (String(row.id) !== callId) {
              return;
            }
            applySession(videoCallingService.mapWire(row));
          });
          unsubs.push(off);
        }
      } catch (err) {
        if (active) {
          Alert.alert(
            'Call unavailable',
            err instanceof Error ? err.message : 'Could not load call',
            [{text: 'OK', onPress: leave}],
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
      unsubs.forEach(fn => fn());
      videoCallingService.leaveMedia().catch(() => undefined);
    };
  }, [applySession, callId, leave]);

  useEffect(() => {
    if (session?.status !== 'connected') {
      return;
    }
    const tick = () => {
      const base = connectedAtRef.current || Date.now();
      setElapsed(Math.floor((Date.now() - base) / 1000));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [session?.status]);

  useEffect(() => {
    if (session?.status !== 'connected') {
      return;
    }
    const id = setInterval(() => {
      videoCallingService
        .heartbeat(callId)
        .then(applySession)
        .catch(() => undefined);
    }, 5000);
    // Sync once when connected so earnings start from server truth.
    videoCallingService
      .heartbeat(callId)
      .then(applySession)
      .catch(() => undefined);
    return () => clearInterval(id);
  }, [applySession, callId, session?.status]);

  const liveEarningsInr = useMemo(
    () => estimateLiveEarningsInr(session, elapsed),
    [elapsed, session],
  );

  const onSubmitReport = useCallback(
    async (reason: string, details: string) => {
      if (!session?.callerId) {
        throw new Error('Caller unavailable');
      }
      try {
        const conversation = await chatService.openWithCaller(session.callerId);
        await chatService.reportUser(conversation.id, reason, details);
      } catch (err) {
        Alert.alert(
          'Report failed',
          err instanceof Error ? err.message : 'Could not submit report',
        );
        throw err;
      }
    },
    [session?.callerId],
  );

  const onEnd = async () => {
    if (endingRef.current) {
      return;
    }
    endingRef.current = true;
    stopCallRingtone();
    try {
      const ended = await videoCallingService.end(callId, 'receiver_hangup');
      applySession(ended);
    } catch {
      leave();
    }
  };

  const onToggleMute = () => {
    setMuted(prev => {
      const next = !prev;
      void getVideoCallProvider().setMicrophoneEnabled?.(!next);
      return next;
    });
  };

  const onFlipCamera = () => {
    setFlipped(v => !v);
    void getVideoCallProvider().flipCamera?.();
  };

  const keepAliveEnabled =
    Boolean(session) &&
    (session?.status === 'connected' || session?.status === 'accepted');

  useOngoingCallKeepAlive({
    enabled: keepAliveEnabled,
    callId: callId || '',
    peerName: session?.caller?.name || 'User',
  });

  if (loading || !session) {
    return (
      <View style={[styles.loading, {paddingTop: insets.top}]}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator color="#9F2FF7" size="large" />
      </View>
    );
  }

  const connected = session.status === 'connected';

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="light-content" />
      {liveVideo ? (
        <StreamCallStage active>
          <MockVideoStage
            remoteName={session.caller.name}
            remoteAvatar={session.caller.avatarUrl}
            caller={session.caller}
            statusLabel={connected ? undefined : session.status}
            timerLabel={connected ? formatCallTimer(elapsed) : undefined}
            earningsInr={liveEarningsInr}
            muted={muted}
            cameraFlipped={flipped}
            connected={connected}
            bottomInset={insets.bottom}
            liveVideoBehind={liveVideo}
            onToggleMute={onToggleMute}
            onFlipCamera={onFlipCamera}
            onEnd={onEnd}
            onSubmitReport={onSubmitReport}
          />
        </StreamCallStage>
      ) : (
        <MockVideoStage
          remoteName={session.caller.name}
          remoteAvatar={session.caller.avatarUrl}
          caller={session.caller}
          statusLabel={connected ? undefined : session.status}
          timerLabel={connected ? formatCallTimer(elapsed) : undefined}
          earningsInr={liveEarningsInr}
          muted={muted}
          cameraFlipped={flipped}
          connected={connected}
          bottomInset={insets.bottom}
          liveVideoBehind={false}
          onToggleMute={onToggleMute}
          onFlipCamera={onFlipCamera}
          onEnd={onEnd}
          onSubmitReport={onSubmitReport}
        />
      )}

      <GiftReceivedOverlay
        gift={receivedGift}
        onHide={() => setReceivedGift(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#000'},
  loading: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

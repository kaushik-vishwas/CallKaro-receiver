import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {CoinIcon, PhoneIcon} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {StreamCallStage} from '../components/StreamCallStage';
import {videoCallingService} from '../services/videoCalling.service';
import {CallSession} from '../types/videoCalling.types';
import {
  startIncomingRingtone,
  stopCallRingtone,
} from '../utils/callRingtone';

type Route = RouteProp<{params: {callId: string}}, 'params'>;
type Nav = NativeStackNavigationProp<Record<string, object | undefined>>;

const AUTO_ACCEPT_SECONDS = 8;

export function IncomingCallScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const {t} = useTranslation();
  const callId = route.params?.callId;
  const [session, setSession] = useState<CallSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [livePreview, setLivePreview] = useState(false);
  const [countdown, setCountdown] = useState(AUTO_ACCEPT_SECONDS);
  const acceptingRef = useRef(false);
  const rejectingRef = useRef(false);

  const onAccept = useCallback(async () => {
    if (acceptingRef.current || rejectingRef.current || busy) {
      return;
    }
    acceptingRef.current = true;
    setBusy(true);
    stopCallRingtone();
    try {
      const call = await videoCallingService.accept(callId);
      stopCallRingtone();
      // Media may already be joined for camera preview — keep session.
      navigation.replace(ROUTE_NAMES.VIDEO_CALL, {callId: call.id});
    } catch (err) {
      acceptingRef.current = false;
      setBusy(false);
      Alert.alert(
        t('incoming.acceptFailed'),
        err instanceof Error ? err.message : t('incoming.tryAgain'),
      );
    }
  }, [busy, callId, navigation, t]);

  const onDecline = useCallback(async () => {
    if (acceptingRef.current || rejectingRef.current || busy) {
      return;
    }
    rejectingRef.current = true;
    setBusy(true);
    stopCallRingtone();
    try {
      await videoCallingService.reject(callId);
    } catch {
      /* still leave UI */
    } finally {
      await videoCallingService.leaveMedia().catch(() => undefined);
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.navigate(ROUTE_NAMES.MAIN_TABS);
      }
    }
  }, [busy, callId, navigation]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const call = await videoCallingService.get(callId);
        if (!active) {
          return;
        }
        setSession(call);
        // Join GetStream early so receiver camera is open while ringing.
        const media = await videoCallingService.joinMedia(call);
        if (!active) {
          return;
        }
        setLivePreview(!media.isMock);
        // Don't start ring if user already accepted/declined during join.
        if (!acceptingRef.current && !rejectingRef.current) {
          void startIncomingRingtone();
        }
      } catch (err) {
        if (active) {
          Alert.alert(
            'Call ended',
            err instanceof Error ? err.message : 'Call unavailable',
            [{text: 'OK', onPress: () => navigation.goBack()}],
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    let unsub: (() => void) | undefined;
    (async () => {
      try {
        await videoCallingService.connect();
        unsub = await videoCallingService.onEvent(
          'call:ended',
          (raw: unknown) => {
            if (!raw || typeof raw !== 'object') {
              return;
            }
            if (String((raw as Record<string, unknown>).id) === callId) {
              stopCallRingtone();
              navigation.goBack();
            }
          },
        );
      } catch {
        // ignore
      }
    })();

    return () => {
      active = false;
      unsub?.();
      stopCallRingtone();
      // Do not leaveMedia here if accepting — VideoCall reuses the session.
      if (!acceptingRef.current) {
        videoCallingService.leaveMedia().catch(() => undefined);
      }
    };
  }, [callId, navigation]);

  useEffect(() => {
    if (loading || !session || busy) {
      return;
    }
    if (countdown <= 0) {
      void onAccept();
      return;
    }
    const id = setTimeout(() => setCountdown(v => v - 1), 1000);
    return () => clearTimeout(id);
  }, [busy, countdown, loading, onAccept, session]);

  if (loading || !session) {
    return (
      <View style={[styles.loading, {paddingTop: insets.top}]}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator color="#FFFFFF" size="large" />
      </View>
    );
  }

  const avatar = session.caller.avatarUrl;
  const isVip = Boolean(session.caller.isVip || session.isVipRate);
  const city = session.caller.city?.trim();
  const metaLine = [city, isVip ? 'VIP' : null].filter(Boolean).join(' · ');
  const coinsPerMin = Math.max(0, Math.round(session.coinRatePerMinute || 0));

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      {livePreview ? <StreamCallStage active /> : null}
      <LinearGradient
        colors={
          livePreview
            ? ['rgba(15,23,42,0.35)', 'rgba(15,23,42,0.72)', 'rgba(15,23,42,0.92)']
            : ['#3B82F6', '#1E3A8A', '#0F172A']
        }
        locations={[0, 0.55, 1]}
        style={[
          styles.overlay,
          {paddingTop: insets.top + 12, paddingBottom: insets.bottom + 28},
        ]}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{t('incoming.title')}</Text>
        </View>

        <Text style={styles.name}>{session.caller.name}</Text>
        {metaLine ? <Text style={styles.meta}>{metaLine}</Text> : null}

        <View style={[styles.avatarRing, isVip && styles.avatarRingVip]}>
          <View style={styles.avatarInner}>
            {avatar ? (
              <Image source={{uri: avatar}} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarLetter}>
                  {(session.caller.name || '?').charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          {isVip ? (
            <View style={styles.vipBadge}>
              <Text style={styles.vipBadgeText}>VIP</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.rateLabel}>{t('incoming.coinsPerMin')}</Text>
        <View style={styles.rateBanner}>
          <CoinIcon size={22} />
          <Text style={styles.rateValue}>{coinsPerMin}</Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.autoAccept}>
            {t('incoming.autoAccept', {
              sec: String(Math.max(0, countdown)).padStart(2, '0'),
            })}
          </Text>
          <View style={styles.actionsRow}>
            <View style={styles.actionCol}>
              <Pressable
                style={[styles.declineBtn, busy && {opacity: 0.75}]}
                onPress={onDecline}
                disabled={busy}>
                <Text style={styles.declineIcon}>✕</Text>
              </Pressable>
              <Text style={styles.acceptLabel}>{t('incoming.decline')}</Text>
            </View>
            <View style={styles.actionCol}>
              <Pressable
                style={[styles.acceptBtn, busy && {opacity: 0.75}]}
                onPress={onAccept}
                disabled={busy}>
                {busy && acceptingRef.current ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <PhoneIcon size={30} color="#FFFFFF" />
                )}
              </Pressable>
              <Text style={styles.acceptLabel}>{t('incoming.accept')}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#0F172A'},
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loading: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    marginTop: 8,
    backgroundColor: '#22C55E',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  name: {
    marginTop: 28,
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
  },
  meta: {
    marginTop: 6,
    color: 'rgba(255,255,255,0.78)',
    fontSize: 15,
    fontWeight: '600',
  },
  avatarRing: {
    marginTop: 28,
    width: 168,
    height: 168,
    borderRadius: 84,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRingVip: {
    borderColor: '#F5C518',
    shadowColor: '#F5C518',
    shadowOpacity: 0.55,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 0},
    elevation: 8,
  },
  avatarInner: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 2,
    borderColor: 'rgba(245,197,24,0.55)',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E7EB',
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1D4ED8',
  },
  avatarLetter: {
    color: '#FFF',
    fontSize: 52,
    fontWeight: '800',
  },
  vipBadge: {
    position: 'absolute',
    right: 6,
    bottom: 10,
    backgroundColor: '#F5C518',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  vipBadgeText: {
    color: '#7A5A00',
    fontSize: 11,
    fontWeight: '900',
  },
  rateLabel: {
    marginTop: 36,
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  rateBanner: {
    marginTop: 10,
    minWidth: 160,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(15,23,42,0.45)',
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  rateValue: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
    width: '100%',
  },
  autoAccept: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingHorizontal: 24,
  },
  actionCol: {alignItems: 'center'},
  declineBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineIcon: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '700',
  },
  acceptBtn: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#16A34A',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 6,
  },
  acceptLabel: {
    marginTop: 10,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

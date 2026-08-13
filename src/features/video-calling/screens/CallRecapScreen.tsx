import React, {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {MainStackParamList} from '@app/navigation/types';
import {CoinIcon, GiftIcon, WalletIcon} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {videoCallingService} from '../services/videoCalling.service';
import {CallSession} from '../types/videoCalling.types';
import {formatCallTimer} from '../utils/formatCallTimer';

type Route = RouteProp<MainStackParamList, typeof ROUTE_NAMES.CALL_RECAP>;
type Nav = NativeStackNavigationProp<MainStackParamList>;

function formatCoins(value: number): string {
  return Math.max(0, Math.round(value)).toLocaleString('en-IN');
}

function formatInr(value: number): string {
  const n = Math.max(0, Number(value) || 0);
  return n.toLocaleString('en-IN', {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

function summarizeGifts(
  gifts: NonNullable<CallSession['gifts']>,
): string {
  if (!gifts.length) {
    return 'No gifts';
  }
  const counts = new Map<string, {name: string; count: number}>();
  for (const gift of gifts) {
    const key = gift.giftId || gift.name;
    const prev = counts.get(key);
    if (prev) {
      prev.count += 1;
    } else {
      counts.set(key, {name: gift.name, count: 1});
    }
  }
  return Array.from(counts.values())
    .map(row => `${row.name} ×${row.count}`)
    .join(' • ');
}

export function CallRecapScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const callId = route.params.callId;
  const [session, setSession] = useState<CallSession | null>(
    route.params.session || null,
  );
  const [loading, setLoading] = useState(!route.params.session);

  useEffect(() => {
    if (route.params.session) {
      return;
    }
    let active = true;
    (async () => {
      try {
        const call = await videoCallingService.get(callId);
        if (active) {
          setSession(call);
        }
      } catch {
        // keep empty
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [callId, route.params.session]);

  const giftSummary = useMemo(
    () => summarizeGifts(session?.gifts || []),
    [session?.gifts],
  );

  const goEarnings = () => {
    navigation.navigate(ROUTE_NAMES.MAIN_TABS, {
      screen: ROUTE_NAMES.EARNINGS_TAB,
    });
  };

  const goHome = () => {
    navigation.navigate(ROUTE_NAMES.MAIN_TABS, {
      screen: ROUTE_NAMES.DASHBOARD_TAB,
    });
  };

  if (loading || !session) {
    return (
      <View style={[styles.loading, {paddingTop: insets.top}]}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator color="#7C3AED" />
      </View>
    );
  }

  const talkCoins = Number(session.receiverCoinsCredited || 0);
  const giftCoins = Number(session.giftsCoinsCharged || 0);
  const totalCoins = talkCoins + giftCoins;
  const earningsInr = Number(session.receiverEarningsInr || 0);
  const durationLabel = formatCallTimer(session.durationSeconds || 0);
  const durationMinutes =
    session.durationSeconds > 0
      ? Math.round((session.durationSeconds / 60) * 10) / 10
      : Number(session.billedMinutes || 0);
  const billed = Math.max(1, Number(session.billedMinutes || 0) || durationMinutes || 1);
  const talkRate =
    talkCoins > 0 && billed > 0
      ? Math.round(talkCoins / Math.max(1, Number(session.billedMinutes) || billed))
      : Math.round(session.coinRatePerMinute || 0);
  const callerName = session.caller.name || 'Caller';
  const callerAge = session.caller.age;
  const callerLabel =
    callerAge != null && callerAge > 0
      ? `${callerName} ${callerAge}`
      : callerName;
  const avatar = session.caller.avatarUrl;

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingBottom: insets.bottom + 100,
        }}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Call recap</Text>

        <View style={styles.earnCard}>
          <Text style={styles.earnLabel}>YOU EARNED</Text>
          <View style={styles.earnRow}>
            <CoinIcon size={28} />
            <Text style={styles.earnCoins}>{formatCoins(totalCoins || talkCoins)}</Text>
          </View>
          <Text style={styles.earnSub}>
            ≈ ₹{formatInr(earningsInr)} from call with {callerName}
          </Text>
        </View>

        <View style={styles.callerCard}>
          <View style={styles.callerLeft}>
            {avatar ? (
              <Image source={{uri: avatar}} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarLetter}>
                  {callerName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={styles.callerName} numberOfLines={1}>
              {callerLabel}
            </Text>
          </View>
          <View style={styles.durationBox}>
            <Text style={styles.durationLabel}>Duration</Text>
            <Text style={styles.durationValue}>{durationLabel}</Text>
          </View>
        </View>

        <View style={styles.breakdownCard}>
          <View style={styles.breakdownRow}>
            <View style={styles.breakdownIcon}>
              <CoinIcon size={18} />
            </View>
            <View style={styles.breakdownBody}>
              <Text style={styles.breakdownTitle}>Talk time earnings</Text>
              <Text style={styles.breakdownSub}>
                {talkRate} coins/min × {durationMinutes} min
              </Text>
            </View>
            <Text style={styles.breakdownValue}>+{formatCoins(talkCoins)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.breakdownRow}>
            <View style={[styles.breakdownIcon, styles.giftIconWrap]}>
              <GiftIcon size={18} color="#7C3AED" />
            </View>
            <View style={styles.breakdownBody}>
              <Text style={styles.breakdownTitle}>Gifts received</Text>
              <Text style={styles.breakdownSub} numberOfLines={2}>
                {giftSummary}
              </Text>
            </View>
            <Text style={styles.breakdownValue}>+{formatCoins(giftCoins)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, {paddingBottom: Math.max(insets.bottom, 16)}]}>
        <Pressable style={styles.cta} onPress={goEarnings}>
          <WalletIcon size={20} color="#FFFFFF" />
          <Text style={styles.ctaText}>View Earnings</Text>
        </Pressable>
        <Pressable onPress={goHome} hitSlop={8}>
          <Text style={styles.secondaryLink}>Back to dashboard</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F8F7FC',
  },
  loading: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 8,
    marginBottom: 18,
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  earnCard: {
    backgroundColor: '#7C3AED',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 22,
    marginBottom: 14,
  },
  earnLabel: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  earnRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  earnCoins: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  earnSub: {
    marginTop: 8,
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    fontWeight: '600',
  },
  callerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#EEEAF8',
  },
  callerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7C3AED',
  },
  avatarLetter: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  callerName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  durationBox: {
    alignItems: 'flex-end',
  },
  durationLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  durationValue: {
    marginTop: 2,
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    fontVariant: ['tabular-nums'],
  },
  breakdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#EEEAF8',
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  breakdownIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF7D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  giftIconWrap: {
    backgroundColor: '#F3E8FF',
  },
  breakdownBody: {
    flex: 1,
  },
  breakdownTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  breakdownSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  breakdownValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#16A34A',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 12,
    backgroundColor: '#F8F7FC',
    gap: 10,
    alignItems: 'center',
  },
  cta: {
    width: '100%',
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: '#7C3AED',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryLink: {
    color: '#6B7280',
    fontSize: 13,
    fontWeight: '600',
  },
});

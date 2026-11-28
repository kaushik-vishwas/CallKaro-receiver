import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {Image, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, Switch, Text, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {LinearGradient} from 'expo-linear-gradient';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch, useAppSelector} from '@state/types';
import {STORAGE_KEYS, accountStorageKey, storageService} from '@services/storage';
import {setUser} from '@features/authentication/store/authentication.slice';
import {profileService} from '@features/profile/services/profile.service';
import {chatService} from '@features/chat/services/chat.service';
import {videoCallingService} from '@features/video-calling';
import {
  CallHistoryItem,
  callsColors,
} from '@features/calls/constants/callsData';
import {mapCallSessionToHistoryItem} from '@features/calls/utils/mapCallHistory';
import {CallSession} from '@features/video-calling/types/videoCalling.types';
import {
  BellIcon,
  BoltIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  PhoneIcon,
  PurseIcon,
} from '@shared/components/icons';
import {Avatar} from '@shared/components/Avatar';
import {CoinAssetIcon} from '../components/ReceiverPermissionIcons';
import {useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {formatCoins, inrToCoins} from '@shared/utils/money';
import {receiverColors} from '@shared/theme';
import {ReceiverPermissionOverlay} from '../components/ReceiverPermissionOverlay';
import {loadNotifications} from '@features/notifications';

function displayName(name?: string): string {
  if (!name) return 'Receiver';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0]}.`;
}

function formatHours(value: number): string {
  return Number(value || 0).toFixed(2);
}

/** Short form for large numbers: 999 → 999, 20000 → 20.0K, 1300000 → 1.3M. */
function formatCompact(value: number): string {
  const n = Math.max(0, Number(value) || 0);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString('en-IN');
}

function formatCount(value: number): string {
  const n = Math.max(0, Number(value) || 0);
  if (n >= 1_000) return formatCompact(n);
  return n < 10 ? `0${n}` : String(n);
}

function formatAvgDurationMins(totalHours: number, totalCalls: number): string {
  const calls = Math.max(0, Number(totalCalls) || 0);
  if (!calls) return '00';
  return String(
    Math.round((Math.max(0, Number(totalHours) || 0) * 60) / calls),
  ).padStart(2, '0');
}

const RECENT_CALL_STATUSES = new Set<CallSession['status']>([
  'ended',
  'missed',
  'rejected',
  'busy',
  'failed',
]);

type StatItem = {
  id: string;
  value: string;
  suffix?: string;
  label: string;
  Icon: (props: {size?: number; color?: string}) => React.JSX.Element;
};

function CoinStack() {
  return (
    <View style={styles.coinStack}>
      <CoinAssetIcon size={108} />
    </View>
  );
}

function RecentCallRow({item}: {item: CallHistoryItem}) {
  return (
    <View style={styles.recentRow}>
      <Avatar uri={item.avatarUrl} size={44} style={styles.recentAvatar} />
      <View style={styles.recentBody}>
        <View style={styles.recentNameRow}>
          <Text style={styles.recentName} numberOfLines={1}>
            {item.name}
          </Text>
          {item.isVip ? (
            <View style={styles.vipBadge}>
              <Text style={styles.vipText}>VIP</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.recentMetaRow}>
          <ClockIcon size={12} color={callsColors.purple} />
          <Text style={styles.recentMeta}>
            {item.type === 'missed' ? 'Missed' : item.durationLabel}
          </Text>
        </View>
      </View>
      <View style={styles.recentTimeCol}>
        <Text style={styles.recentDay}>{item.dayLabel}</Text>
        <Text style={styles.recentTime}>{item.timeLabel}</Text>
      </View>
    </View>
  );
}

export function DashboardScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const {t} = useTranslation();

  const user = useAppSelector(state => state.authentication.user);
  const token = useAppSelector(state => state.authentication.token);
  const unreadNotifications = useAppSelector(
    state => state.notifications.unreadCount,
  );

  const [onlineBusy, setOnlineBusy] = useState(false);
  const [showPermissions, setShowPermissions] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [recentCalls, setRecentCalls] = useState<CallHistoryItem[]>([]);

  const isOnline = Boolean(user?.isOnline);
  const userId = user?.id;

  const loadRecentCalls = useCallback(async () => {
    try {
      const sessions = await videoCallingService.history(20);
      setRecentCalls(
        sessions
          .filter(session => RECENT_CALL_STATUSES.has(session.status))
          .slice(0, 5)
          .map(mapCallSessionToHistoryItem),
      );
    } catch {
      // Keep the last loaded list on transient errors.
    }
  }, []);

  useEffect(() => {
    if (!token) {
      return;
    }
    let active = true;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        await videoCallingService.connect();
        const offEnded = await videoCallingService.onEvent(
          'call:ended',
          () => {
            if (active) {
              void loadRecentCalls();
            }
          },
        );
        const offMissed = await videoCallingService.onEvent(
          'call:missed',
          () => {
            if (active) {
              void loadRecentCalls();
            }
          },
        );
        unsubscribe = () => {
          offEnded();
          offMissed();
        };
      } catch {
        /* ignore */
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [loadRecentCalls, token]);

  const onToggleOnline = async (next: boolean) => {
    if (!user || onlineBusy) return;

    const previous = Boolean(user.isOnline);
    dispatch(setUser({...user, isOnline: next}));
    setOnlineBusy(true);

    try {
      const updated = await profileService.setOnline(next);
      dispatch(setUser(updated));

      if (next) {
        chatService.connect().catch(() => undefined);
      }
    } catch (error) {
      dispatch(setUser({...user, isOnline: previous}));
      Alert.alert(
        t('dashboard.onlineStatusTitle'),
        error instanceof Error ? error.message : t('common.error'),
      );
    } finally {
      setOnlineBusy(false);
    }
  };

  const refreshDashboard = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        dispatch(loadNotifications()),
        profileService
          .getProfile()
          .then(next => dispatch(setUser(next)))
          .catch(() => undefined),
        loadRecentCalls(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [dispatch, loadRecentCalls]);

  useEffect(() => {
    let cancelled = false;

    async function loadPermissionPref() {
      if (!userId) {
        if (!cancelled) setShowPermissions(false);
        return;
      }

      const key = accountStorageKey(STORAGE_KEYS.PERMISSIONS_DONE, userId);
      const value = await storageService.getItem(key);

      if (!cancelled) setShowPermissions(value !== '1');
    }

    void loadPermissionPref();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      dispatch(loadNotifications());
      profileService
        .getProfile()
        .then(next => dispatch(setUser(next)))
        .catch(() => undefined);
      void loadRecentCalls();
    }, [dispatch, loadRecentCalls]),
  );

  const totalCalls = Number(user?.totalCalls ?? 0);
  const totalHours = Number(user?.totalHours ?? 0);
  // Today's earnings (IST) from the backend; coins are that amount at the current coin value.
  const earningsTodayInr = Number(user?.earningsTodayInr ?? 0);
  const coinsToday = inrToCoins(earningsTodayInr);
  // Big header card: lifetime earnings in coins.
  const totalEarnedCoins = inrToCoins(Number(user?.totalEarned ?? 0));

  const stats = useMemo<StatItem[]>(
    () => [
      {
        id: 'earned',
        value: formatCount(coinsToday),
        label: 'Coins earned today',
        Icon: PurseIcon,
      },
      {
        id: 'calls',
        value: formatCount(totalCalls),
        label: 'Total Calls attended',
        Icon: PhoneIcon,
      },
      {
        id: 'avg',
        value: formatAvgDurationMins(totalHours, totalCalls),
        suffix: 'min',
        label: 'Average duration',
        Icon: ClockIcon,
      },
      {
        id: 'time',
        value: formatHours(totalHours),
        suffix: 'Hours',
        label: 'Total Time',
        Icon: ClockIcon,
      },
    ],
    [coinsToday, totalCalls, totalHours],
  );

  const avatar =
    user?.avatarUrl ||
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop';

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={SCREEN_BG}
        translucent
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refreshDashboard()}
            tintColor={PURPLE}
            colors={[PURPLE]}
          />
        }
        contentContainerStyle={[
          styles.scrollContent,
          {paddingTop: Math.max(insets.top, 8) + 4},
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.profileRow}>
            <View style={styles.avatarWrap}>
              <Image source={{uri: avatar}} style={styles.avatar} />
              <View
                style={[
                  styles.onlineDot,
                  !isOnline && styles.onlineDotOffline,
                ]}
              />
            </View>

            <View>
              <Text style={styles.role}>RECEIVER</Text>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{displayName(user?.name)}</Text>
                <View style={styles.verified}>
                  <CheckIcon size={12} color="#22A06B" />
                </View>
              </View>
            </View>
          </View>

          <Pressable
            style={styles.bellBtn}
            hitSlop={8}
            onPress={() =>
              navigation.navigate(ROUTE_NAMES.NOTIFICATIONS as never)
            }
          >
            <BellIcon size={21} color={TEXT} />
            {unreadNotifications > 0 ? (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>
                  {unreadNotifications > 9 ? '9+' : String(unreadNotifications)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {/* EARNINGS CARD */}
        <LinearGradient
          colors={['#241326', '#692744']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0.85}}
          style={styles.earningsCard}
        >
          <View style={styles.earningsOrb} />

          <View style={styles.earningsText}>
            <Text style={styles.earningsLabel}>TOTAL EARNINGS</Text>
            <View style={styles.earningsCoinsRow}>
              <Text style={styles.earningsAmount}>
                {formatCompact(totalEarnedCoins)}
              </Text>
              <Text style={styles.earningsCoins}>coins</Text>
            </View>
          </View>

          <CoinStack />
        </LinearGradient>

        {/* STATS */}
        <View style={styles.statsGrid}>
          {stats.map(stat => {
            const StatIcon = stat.Icon;
            const iconColor =
              stat.id === 'earned'
                ? '#C58A12'
                : stat.id === 'calls'
                  ? '#A32AF2'
                  : '#6D6673';

            return (
              <View key={stat.id} style={styles.statCard}>
                <View
                  style={[
                    styles.statIconWrap,
                    stat.id === 'earned'
                      ? styles.statIconGold
                      : stat.id === 'calls'
                        ? styles.statIconPurple
                        : styles.statIconNeutral,
                  ]}
                >
                  <StatIcon size={19} color={iconColor} />
                </View>

                <View style={styles.statValueRow}>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  {stat.suffix ? (
                    <Text style={styles.statSuffix}>{stat.suffix}</Text>
                  ) : null}
                </View>

                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            );
          })}
        </View>

        {/* QUICK ACTIONS */}
        <Text style={styles.sectionLabel}>QUICK ACTIONS</Text>

        <LinearGradient
          colors={['#A326F5', '#A72AF1']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.onlineCard}
        >
          <View style={styles.onlineLeft}>
            <View style={styles.bolt}>
              <BoltIcon size={20} color="#FFFFFF" />
            </View>

            <View>
              <Text style={styles.onlineTitle}>
                {isOnline ? 'Online' : 'Go Online'}
              </Text>
              <Text style={styles.onlineSub}>
                {isOnline ? 'Accepting calls' : 'Accept calls'}
              </Text>
            </View>
          </View>

          <Switch
            value={isOnline}
            disabled={onlineBusy}
            onValueChange={next => void onToggleOnline(next)}
            trackColor={{
              false: 'rgba(255,255,255,0.35)',
              true: '#F4A7CE',
            }}
            thumbColor="#FFFFFF"
            ios_backgroundColor="rgba(255,255,255,0.35)"
          />
        </LinearGradient>

        {/* WITHDRAW + ANALYTICS */}
        <View style={styles.actionRow}>
          <Pressable
            style={styles.actionCardPressable}
            onPress={() =>
              navigation.getParent()?.navigate(ROUTE_NAMES.WITHDRAW as never)
            }
          >
            <LinearGradient
              colors={['#D5A52E', '#F6D979', '#E9BE49']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
              style={[styles.actionCard, styles.withdrawCard]}
            >
              <View style={styles.actionIconGold}>
                <PurseIcon size={19} color="#6C4900" />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitle} numberOfLines={1}>Withdraw</Text>
                <Text style={styles.actionSub} numberOfLines={1}>
                  {`${formatCompact(inrToCoins(Number(user?.walletBalance ?? 0)))} coins ready`}
                </Text>
              </View>
            </LinearGradient>
          </Pressable>

          <Pressable
            style={styles.actionCardPressable}
            onPress={() =>
              navigation.getParent()?.navigate(ROUTE_NAMES.ANALYTICS as never)
            }
          >
            <View style={[styles.actionCard, styles.analyticsCard]}>
              <View style={styles.actionIconLight}>
                <ChartIcon size={19} color={TEXT} />
              </View>
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitleDark} numberOfLines={1}>Analytics</Text>
                <Text style={styles.actionSubDark} numberOfLines={1}>View insights</Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* RECENT CALLS */}
        <View style={styles.recentHeader}>
          <Text style={styles.recentTitle}>Recent calls</Text>
          <Pressable
            onPress={() =>
              navigation.navigate(ROUTE_NAMES.CALLS_TAB as never)
            }
          >
            <Text style={styles.viewAll}>View all</Text>
          </Pressable>
        </View>

        {recentCalls.length === 0 ? (
          <View style={styles.emptyRecent}>
            <Text style={styles.emptyText}>No Recent calls</Text>
          </View>
        ) : (
          <View style={styles.recentList}>
            {recentCalls.map(item => (
              <RecentCallRow key={item.id} item={item} />
            ))}
          </View>
        )}

      </ScrollView>

      <ReceiverPermissionOverlay
        visible={showPermissions}
        onComplete={async () => {
          if (userId) {
            await storageService.setItem(
              accountStorageKey(STORAGE_KEYS.PERMISSIONS_DONE, userId),
              '1',
            );
          }
          setShowPermissions(false);
        }}
      />
    </View>
  );
}

const SCREEN_BG = '#FCF9FC';
const TEXT = '#17141B';
const MUTED = '#77717E';
const PURPLE = '#9C27F4';
const BORDER = '#F0EBF1';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },

  scrollContent: {
    paddingHorizontal: 24,
  },

  header: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatarWrap: {
    width: 52,
    height: 52,
    borderRadius: 15,
    borderWidth: 2.5,
    borderColor: '#FF4E93',
    padding: 2,
    position: 'relative',
    marginRight: 11,
    overflow: 'visible',
  },

  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    backgroundColor: '#E8E3E9',
  },

  onlineDot: {
    position: 'absolute',
    right: -3,
    bottom: -2,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#3DDC84',
    borderWidth: 2,
    borderColor: SCREEN_BG,
  },

  onlineDotOffline: {
    backgroundColor: '#9CA3AF',
  },

  role: {
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '700',
    color: '#847C89',
    letterSpacing: 0.3,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },

  name: {
    fontSize: 23,
    lineHeight: 27,
    fontWeight: '800',
    color: TEXT,
  },

  verified: {
    width: 18,
    height: 18,
    borderRadius: 9,
    marginLeft: 7,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.4,
    borderColor: '#22A06B',
  },

  bellBtn: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.035,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 3},
    elevation: 1,
  },

  bellBadge: {
    position: 'absolute',
    top: 6,
    right: 7,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
  },

  earningsCard: {
    height: 151,
    borderRadius: 22,
    overflow: 'hidden',
    paddingHorizontal: 23,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 23,
    position: 'relative',
  },

  earningsOrb: {
    position: 'absolute',
    width: 175,
    height: 175,
    borderRadius: 88,
    right: -5,
    top: -55,
    backgroundColor: 'rgba(247,185,108,0.20)',
  },

  earningsText: {
    zIndex: 2,
  },

  earningsLabel: {
    color: 'rgba(255,255,255,0.64)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },

  earningsAmount: {
    marginTop: 7,
    color: '#FFFFFF',
    fontSize: 53,
    lineHeight: 57,
    fontWeight: '800',
    letterSpacing: -1.5,
  },

  earningsCoinsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 1,
  },

  earningsCoins: {
    color: 'rgba(255,255,255,0.70)',
    fontSize: 14,
    fontWeight: '500',
  },

  coinStack: {
    width: 108,
    height: 88,
    marginRight: 4,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 15,
    marginBottom: 27,
  },

  statCard: {
    width: '48.1%',
    height: 143,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 19,
    paddingTop: 18,
    borderWidth: 1,
    borderColor: '#F2EDF3',
    shadowColor: '#000',
    shadowOpacity: 0.045,
    shadowRadius: 11,
    shadowOffset: {width: 0, height: 4},
    elevation: 1,
  },

  statIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#F2EAF6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  statIconGold: {
    backgroundColor: '#FFF0C7',
  },

  statIconPurple: {
    backgroundColor: '#EEE0FF',
  },

  statIconNeutral: {
    backgroundColor: '#F1EAF5',
  },

  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },

  statValue: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '800',
    color: TEXT,
    letterSpacing: -0.5,
  },

  statSuffix: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '800',
    color: '#9B94A2',
  },

  statLabel: {
    marginTop: 2,
    fontSize: 14,
    color: '#706A75',
    lineHeight: 18,
  },

  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6D6673',
    letterSpacing: 0.45,
    marginBottom: 12,
  },

  onlineCard: {
    height: 83,
    borderRadius: 21,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
    shadowColor: '#A52AF2',
    shadowOpacity: 0.17,
    shadowRadius: 13,
    shadowOffset: {width: 0, height: 7},
    elevation: 3,
  },

  onlineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  bolt: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  onlineTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    lineHeight: 20,
    fontWeight: '800',
  },

  onlineSub: {
    color: 'rgba(255,255,255,0.80)',
    fontSize: 12,
    marginTop: 2,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 23,
  },

  actionCardPressable: {
    flex: 1,
    minWidth: 0,
    height: 83,
    borderRadius: 21,
    overflow: 'hidden',
  },

  actionCard: {
    flex: 1,
    height: 83,
    borderRadius: 21,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  actionTextWrap: {
    flex: 1,
    minWidth: 0,
  },

  withdrawCard: {
  },

  analyticsCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0EBF1',
  },

  actionIconGold: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },

  actionIconLight: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#F3EDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },

  actionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#4D3500',
  },

  actionSub: {
    marginTop: 2,
    fontSize: 12,
    color: '#82691C',
  },

  actionTitleDark: {
    fontSize: 16,
    fontWeight: '800',
    color: TEXT,
  },

  actionSubDark: {
    marginTop: 2,
    fontSize: 12,
    color: '#918B96',
  },

  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },

  recentTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: TEXT,
  },

  viewAll: {
    fontSize: 13,
    fontWeight: '800',
    color: '#F34E89',
  },

  emptyRecent: {
    height: 207,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1ECF2',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.035,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 3},
    elevation: 1,
  },

  emptyText: {
    color: '#7E7783',
    fontSize: 14,
  },

  recentList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BORDER,
    overflow: 'hidden',
  },

  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: BORDER,
  },

  recentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 10,
    backgroundColor: BORDER,
  },

  recentBody: {
    flex: 1,
    minWidth: 0,
  },

  recentNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  recentName: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
    color: TEXT,
  },

  vipBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },

  vipText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#B45309',
  },

  recentMetaRow: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },

  recentMeta: {
    marginLeft: 4,
    fontSize: 12,
    color: '#77717E',
    fontWeight: '600',
  },

  recentTimeCol: {
    alignItems: 'flex-end',
  },

  recentDay: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT,
  },

  recentTime: {
    marginTop: 2,
    fontSize: 11,
    color: '#8B8590',
  },

  profileIcon: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#A29AA8',
    borderRadius: 10,
    position: 'relative',
  },
});

export default DashboardScreen;

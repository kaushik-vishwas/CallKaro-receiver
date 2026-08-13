import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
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
import {
  BellIcon,
  BoltIcon,
  ChartIcon,
  CheckIcon,
  ClockIcon,
  PhoneIcon,
  PurseIcon,
} from '@shared/components/icons';
import {useResponsive, useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {receiverColors} from '@shared/theme';
import {ReceiverPermissionOverlay} from '../components/ReceiverPermissionOverlay';
import {loadNotifications} from '@features/notifications';

function displayName(name?: string): string {
  if (!name) {
    return 'Receiver';
  }
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0];
  }
  return `${parts[0]} ${parts[1][0]}.`;
}

function formatHours(value: number): string {
  return Number(value || 0).toFixed(2);
}

/** Average call length in minutes from total hours / total calls. */
function formatAvgDurationMins(totalHours: number, totalCalls: number): string {
  const calls = Math.max(0, Number(totalCalls) || 0);
  if (calls <= 0) {
    return '0.00 min';
  }
  const avgMins = (Math.max(0, Number(totalHours) || 0) * 60) / calls;
  return `${avgMins.toFixed(2)} min`;
}

type StatItem = {
  id: string;
  value: string;
  label: string;
  Icon: (props: {size?: number; color?: string}) => React.JSX.Element;
};

function VipBadge() {
  return (
    <View style={styles.vipBadge}>
      <Text style={styles.vipText}>VIP</Text>
    </View>
  );
}

function RecentCallRow({item}: {item: CallHistoryItem}) {
  return (
    <View style={styles.recentRow}>
      <Image source={{uri: item.avatarUrl}} style={styles.recentAvatar} />
      <View style={styles.recentBody}>
        <View style={styles.recentNameRow}>
          <Text style={styles.recentName} numberOfLines={1}>
            {item.name}
          </Text>
          {item.isVip ? <VipBadge /> : null}
        </View>
        <View style={styles.recentMetaRow}>
          <ClockIcon size={12} color={callsColors.purple} />
          <Text style={styles.recentMeta}>
            {item.type === 'missed' ? 'Missed' : `${item.durationMins} mins`}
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
  const {ms, isCompact} = useResponsive();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const user = useAppSelector(state => state.authentication.user);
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
      const sessions = await videoCallingService.history();
      setRecentCalls(sessions.map(mapCallSessionToHistoryItem).slice(0, 5));
    } catch {
      setRecentCalls([]);
    }
  }, []);

  const onToggleOnline = async (next: boolean) => {
    if (!user || onlineBusy) {
      return;
    }
    const previous = Boolean(user.isOnline);
    dispatch(setUser({...user, isOnline: next}));
    setOnlineBusy(true);
    try {
      const updated = await profileService.setOnline(next);
      dispatch(setUser(updated));
      if (next) {
        // Ensure live socket so caller-app discover/chat shows Online.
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

  // Permissions: once per account.
  useEffect(() => {
    let cancelled = false;

    async function loadPermissionPref() {
      if (!userId) {
        if (!cancelled) {
          setShowPermissions(false);
        }
        return;
      }

      const key = accountStorageKey(STORAGE_KEYS.PERMISSIONS_DONE, userId);
      const value = await storageService.getItem(key);
      if (cancelled) {
        return;
      }
      setShowPermissions(value !== '1');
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

  const stats = useMemo<StatItem[]>(
    () => [
      {
        id: 'earned',
        value: `₹${Math.round(Number(user?.walletBalance ?? 0)).toLocaleString('en-IN')}`,
        label: t('dashboard.walletBalance'),
        Icon: PurseIcon,
      },
      {
        id: 'calls',
        value: String(totalCalls),
        label: t('dashboard.totalCalls'),
        Icon: PhoneIcon,
      },
      {
        id: 'avg',
        value: formatAvgDurationMins(totalHours, totalCalls),
        label: t('dashboard.avgDuration'),
        Icon: ClockIcon,
      },
      {
        id: 'time',
        value: t('dashboard.hours', {count: formatHours(totalHours)}),
        label: t('dashboard.totalTime'),
        Icon: ClockIcon,
      },
    ],
    [t, totalCalls, totalHours, user?.walletBalance],
  );

  const avatar =
    user?.avatarUrl ||
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop';

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void refreshDashboard();
            }}
            tintColor={receiverColors.primary}
            colors={[receiverColors.primary]}
          />
        }
        contentContainerStyle={{
          paddingHorizontal: isCompact ? 14 : ms(16),
          paddingBottom: isCompact ? 20 : 28,
        }}>
        <View style={styles.header}>
          <View style={styles.profileRow}>
            <Image source={{uri: avatar}} style={styles.avatar} />
            <View>
              <Text style={styles.role}>{t('dashboard.role')}</Text>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{displayName(user?.name)}</Text>
                <CheckIcon size={16} color={receiverColors.success} />
              </View>
            </View>
          </View>
          <Pressable
            style={styles.bellBtn}
            hitSlop={8}
            onPress={() => navigation.navigate(ROUTE_NAMES.NOTIFICATIONS as never)}>
            <BellIcon size={20} color={receiverColors.text} />
            {unreadNotifications > 0 ? (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>
                  {unreadNotifications > 9 ? '9+' : String(unreadNotifications)}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        <LinearGradient
          colors={[...receiverColors.earningsCard]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.earningsCard}>
          <View style={styles.earningsText}>
            <Text style={styles.earningsLabel}>{t('dashboard.earnings')}</Text>
            <Text style={styles.earningsAmount}>
              ₹{Number(user?.totalEarned ?? user?.earnings ?? user?.walletBalance ?? 0).toLocaleString('en-IN', {
                maximumFractionDigits: 0,
              })}
            </Text>
            <Text style={styles.earningsCoins}>
              {t('dashboard.available', {
                amount: Number(user?.walletBalance ?? 0).toLocaleString('en-IN', {
                  maximumFractionDigits: 0,
                }),
              })}
            </Text>
          </View>
          <View style={styles.coinStack}>
            <PurseIcon size={36} color="#FFFFFF" />
          </View>
        </LinearGradient>

        <View style={styles.statsGrid}>
          {stats.map(stat => {
            const StatIcon = stat.Icon;
            return (
              <View key={stat.id} style={styles.statCard}>
                <View style={styles.statIconWrap}>
                  <StatIcon size={22} color={receiverColors.primary} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>{t('dashboard.quickActions')}</Text>

        <LinearGradient
          colors={[...receiverColors.onlineBar]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 0}}
          style={styles.onlineCard}>
          <View style={styles.onlineLeft}>
            <View style={styles.bolt}>
              <BoltIcon size={20} color={receiverColors.white} />
            </View>
            <View>
              <Text style={styles.onlineTitle}>
                {isOnline ? t('dashboard.imOnline') : t('dashboard.goOnline')}
              </Text>
              <Text style={styles.onlineSub}>
                {isOnline
                  ? t('dashboard.acceptingCalls')
                  : t('dashboard.acceptCalls')}
              </Text>
            </View>
          </View>
          <Switch
            value={isOnline}
            disabled={onlineBusy}
            onValueChange={next => {
              void onToggleOnline(next);
            }}
            trackColor={{
              false: 'rgba(255,255,255,0.35)',
              true: '#F9A8D4',
            }}
            thumbColor={receiverColors.white}
          />
        </LinearGradient>

        <Pressable
          style={styles.queueBanner}
          onPress={() =>
            navigation.getParent()?.navigate(ROUTE_NAMES.MISSED_CALLS as never)
          }>
          <Text style={styles.queueBannerTitle}>{t('dashboard.waitingQueue')}</Text>
          <Text style={styles.queueBannerSub}>
            {t('dashboard.waitingQueueSub')}
          </Text>
        </Pressable>

        <View style={styles.actionRow}>
          <Pressable
            style={[styles.actionCard, styles.withdrawCard]}
            onPress={() =>
              navigation.getParent()?.navigate(ROUTE_NAMES.WITHDRAW as never)
            }>
            <PurseIcon size={24} color="#5B3A00" />
            <Text style={styles.actionTitle}>{t('dashboard.withdraw')}</Text>
            <Text style={styles.actionSub}>{t('dashboard.withdrawReady')}</Text>
          </Pressable>
          <Pressable
            style={[styles.actionCard, styles.analyticsCard]}
            onPress={() =>
              navigation.getParent()?.navigate(ROUTE_NAMES.ANALYTICS as never)
            }>
            <ChartIcon size={24} color={receiverColors.text} />
            <Text style={styles.actionTitleDark}>{t('dashboard.analytics')}</Text>
            <Text style={styles.actionSubDark}>{t('dashboard.viewInsights')}</Text>
          </Pressable>
        </View>

        <View style={styles.recentHeader}>
          <Text style={styles.recentTitle}>{t('dashboard.recentCalls')}</Text>
          <Pressable
            onPress={() => navigation.navigate(ROUTE_NAMES.CALLS_TAB as never)}>
            <Text style={styles.viewAll}>{t('common.viewAll')}</Text>
          </Pressable>
        </View>
        {recentCalls.length === 0 ? (
          <View style={styles.emptyRecent}>
            <Text style={styles.emptyText}>{t('dashboard.noRecent')}</Text>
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

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: receiverColors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: receiverColors.border,
  },
  role: {
    fontSize: 10,
    fontWeight: '700',
    color: receiverColors.textMuted,
    letterSpacing: 0.6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: receiverColors.text,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: receiverColors.white,
    borderWidth: 1,
    borderColor: receiverColors.border,
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  earningsCard: {
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    minHeight: 118,
  },
  earningsText: {
    flex: 1,
  },
  earningsLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  earningsAmount: {
    marginTop: 8,
    color: receiverColors.white,
    fontSize: 36,
    fontWeight: '800',
  },
  earningsCoins: {
    marginTop: 2,
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
  },
  coinStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinStackOffset: {
    marginLeft: -14,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    width: '48%',
    backgroundColor: receiverColors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: receiverColors.border,
  },
  statIconWrap: {
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: receiverColors.text,
  },
  statLabel: {
    marginTop: 4,
    fontSize: 12,
    color: receiverColors.textSecondary,
    lineHeight: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: receiverColors.textMuted,
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  onlineCard: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  queueBanner: {
    backgroundColor: '#111827',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  queueBannerTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  queueBannerSub: {
    marginTop: 4,
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '500',
  },
  onlineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bolt: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineTitle: {
    color: receiverColors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  onlineSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  actionCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    minHeight: 110,
    gap: 10,
  },
  withdrawCard: {
    backgroundColor: receiverColors.withdrawBg,
  },
  analyticsCard: {
    backgroundColor: receiverColors.white,
    borderWidth: 1,
    borderColor: receiverColors.border,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#5B3A00',
  },
  actionSub: {
    marginTop: -6,
    fontSize: 12,
    color: '#8B6914',
  },
  actionTitleDark: {
    fontSize: 16,
    fontWeight: '800',
    color: receiverColors.text,
  },
  actionSubDark: {
    marginTop: -6,
    fontSize: 12,
    color: receiverColors.textSecondary,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: receiverColors.text,
  },
  viewAll: {
    fontSize: 13,
    fontWeight: '700',
    color: receiverColors.accentPink,
  },
  emptyRecent: {
    backgroundColor: receiverColors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: receiverColors.border,
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: receiverColors.textMuted,
    fontSize: 14,
  },
  recentList: {
    backgroundColor: receiverColors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: receiverColors.border,
    overflow: 'hidden',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: receiverColors.border,
    gap: 10,
  },
  recentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: receiverColors.border,
  },
  recentBody: {flex: 1, minWidth: 0},
  recentNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recentName: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
    color: receiverColors.text,
  },
  vipBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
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
    gap: 4,
  },
  recentMeta: {
    fontSize: 12,
    color: receiverColors.textSecondary,
    fontWeight: '600',
  },
  recentTimeCol: {alignItems: 'flex-end'},
  recentDay: {
    fontSize: 11,
    fontWeight: '700',
    color: receiverColors.text,
  },
  recentTime: {
    marginTop: 2,
    fontSize: 11,
    color: receiverColors.textMuted,
  },
});

import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {videoCallingService} from '@features/video-calling';
import {
  BackIcon,
  ClockIcon,
  SearchIcon,
} from '@shared/components/icons';
import {Avatar} from '@shared/components/Avatar';
import {useTranslation} from '@shared/i18n';
import {
  useFloatingTabBarMetrics,
  useResponsive,
  useScreenInsets,
} from '@shared/hooks';
import {
  CallFilter,
  CallHistoryItem,
  callsColors,
} from '../constants/callsData';
import {mapCallSessionToHistoryItem} from '../utils/mapCallHistory';

const FILTERS: Array<{id: CallFilter; labelKey: string}> = [
  {id: 'all', labelKey: 'calls.filterAll'},
  {id: 'video', labelKey: 'calls.filterVideo'},
  {id: 'missed', labelKey: 'calls.filterMissed'},
];

function goToStack(
  navigation: {getParent: () => unknown},
  route: string,
  params?: object,
) {
  const parent = navigation.getParent() as
    | {navigate: (name: string, params?: object) => void}
    | undefined;
  if (parent?.navigate) {
    parent.navigate(route, params);
    return;
  }
  (navigation as unknown as {navigate: (name: string, params?: object) => void}).navigate(
    route,
    params,
  );
}

function VipBadge() {
  return (
    <View style={styles.vipBadge}>
      <Text style={styles.vipText}>VIP</Text>
    </View>
  );
}

function CallRow({
  item,
  onPress,
}: {
  item: CallHistoryItem;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <Avatar uri={item.avatarUrl} size={52} style={styles.avatar} />
      <View style={styles.rowBody}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{item.name}</Text>
          {item.isVip ? <VipBadge /> : null}
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>
            {Math.round(item.coins || 0).toLocaleString('en-IN')} coins
          </Text>
          <ClockIcon size={13} color={callsColors.purple} />
          <Text style={styles.metaText}>{item.durationLabel}</Text>
        </View>
      </View>
      <View style={styles.timeCol}>
        <Text style={styles.dayLabel}>{item.dayLabel}</Text>
        <Text style={styles.timeLabel}>{item.timeLabel}</Text>
      </View>
    </Pressable>
  );
}

export function CallsScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const {ms, isCompact} = useResponsive();
  const tabMetrics = useFloatingTabBarMetrics(insets.bottom);
  const navigation = useNavigation();
  const {t} = useTranslation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CallFilter>('all');
  const [history, setHistory] = useState<CallHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const sessions = await videoCallingService.history();
      setHistory(sessions.map(mapCallSessionToHistoryItem));
    } catch (e) {
      setHistory([]);
      setError(e instanceof Error ? e.message : t('calls.loadError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load]),
  );

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter(item => {
      if (filter === 'video' && item.type !== 'video') {
        return false;
      }
      if (filter === 'missed' && item.type !== 'missed') {
        return false;
      }
      if (q && !item.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [filter, history, query]);

  const onSelectFilter = (next: CallFilter) => {
    if (next === 'missed') {
      goToStack(navigation, ROUTE_NAMES.MISSED_CALLS);
      return;
    }
    setFilter(next);
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable
          style={styles.headerBtn}
          onPress={() =>
            (navigation as {navigate: (n: string) => void}).navigate(
              ROUTE_NAMES.DASHBOARD_TAB,
            )
          }>
          <BackIcon size={22} color={callsColors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('calls.title')}</Text>
        <View style={styles.headerBtn} />
      </View>

      <View
        style={[
          styles.content,
          {paddingHorizontal: isCompact ? 14 : ms(16)},
        ]}>
        <View style={styles.searchBox}>
          <SearchIcon size={18} color={callsColors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('calls.searchPlaceholder')}
            placeholderTextColor={callsColors.muted}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.filters}>
          {FILTERS.map(item => {
            const active = item.id === filter;
            const isMissed = item.id === 'missed';
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectFilter(item.id)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text
                  style={[
                    styles.chipText,
                    isMissed && !active && styles.chipMissed,
                    active && styles.chipTextActive,
                  ]}>
                  {t(item.labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {loading && history.length === 0 ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={callsColors.purple} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void load(true)}
              tintColor={callsColors.purple}
            />
          }
          contentContainerStyle={{
            paddingHorizontal: isCompact ? 14 : ms(16),
            paddingBottom: tabMetrics.contentBottomPad,
            flexGrow: 1,
          }}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({item}) => (
            <CallRow
              item={item}
              onPress={() => goToStack(navigation, ROUTE_NAMES.CHAT_LIST)}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {error || t('calls.empty')}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: callsColors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 6,
  },
  headerBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: callsColors.text,
  },
  content: {
    marginBottom: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: callsColors.searchBg,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: callsColors.text,
    paddingVertical: 10,
  },
  filters: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    marginBottom: 8,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: callsColors.searchBg,
  },
  chipActive: {
    backgroundColor: callsColors.purple,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '700',
    color: callsColors.text,
  },
  chipMissed: {
    color: callsColors.pink,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: callsColors.searchBg,
  },
  rowBody: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: callsColors.text,
  },
  vipBadge: {
    backgroundColor: callsColors.vipBg,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  vipText: {
    fontSize: 10,
    fontWeight: '800',
    color: callsColors.vipText,
  },
  metaRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginRight: 6,
  },
  timeCol: {
    alignItems: 'flex-end',
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: callsColors.muted,
  },
  timeLabel: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
    color: callsColors.muted,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: callsColors.border,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: callsColors.muted,
    fontWeight: '600',
  },
});

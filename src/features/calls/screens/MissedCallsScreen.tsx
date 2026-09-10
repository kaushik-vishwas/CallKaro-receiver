import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {BackIcon, ClockIcon} from '@shared/components/icons';
import {useResponsive, useScreenInsets} from '@shared/hooks';
import {chatService} from '@features/chat/services/chat.service';
import {MissedFilter, callsColors} from '../constants/callsData';
import {
  callQueueService,
  QueueCaller,
} from '../services/callQueue.service';

const purple = '#9F2FF7';
const pink = '#FF2D78';
const gold = '#F5C518';

const FILTERS: Array<{id: MissedFilter; label: string}> = [
  {id: 'all', label: 'All'},
  {id: 'vip', label: 'VIP'},
  {id: 'recent', label: 'Recent'},
];

function VipBadge() {
  return (
    <View style={styles.vipBadge}>
      <Text style={styles.vipText}>VIP</Text>
    </View>
  );
}

function formatWaitLabel(raw?: string, createdAt?: string): string {
  if (raw && /waited/i.test(raw)) {
    return raw;
  }
  if (createdAt) {
    const ms = Date.now() - new Date(createdAt).getTime();
    const mins = Math.max(0, Math.floor(ms / 60000));
    if (mins < 1) return 'Waited just now';
    if (mins === 1) return 'Waited 1 Min ago';
    if (mins < 60) return `Waited ${mins} Mins ago`;
    const hours = Math.floor(mins / 60);
    if (hours === 1) return 'Waited 1 Hour ago';
    return `Waited ${hours} Hours ago`;
  }
  if (!raw) {
    return 'Waited just now';
  }
  // Legacy labels like "12 mins"
  const match = raw.match(/(\d+)\s*min/i);
  if (match) {
    const n = Number(match[1]);
    return n === 1 ? 'Waited 1 Min ago' : `Waited ${n} Mins ago`;
  }
  if (/just now/i.test(raw)) {
    return 'Waited just now';
  }
  return `Waited ${raw} ago`;
}

function WaitingCard({
  item,
  calling,
  autoCallingSec,
}: {
  item: QueueCaller;
  calling?: boolean;
  autoCallingSec?: number | null;
}) {
  const waitText = formatWaitLabel(item.waitedLabel, item.createdAt);
  const actionLabel = calling
    ? autoCallingSec != null && autoCallingSec > 0
      ? `Auto Calling in ${autoCallingSec} Sec`
      : 'Auto Calling…'
    : 'Call Back';

  return (
    <View style={styles.card}>
      <Text style={styles.rank}>#{item.rank}</Text>
      <View style={styles.cardTop}>
        <Image
          source={{
            uri:
              item.avatarUrl ||
              'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
          }}
          style={styles.avatar}
        />
        <View style={styles.cardCopy}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            {item.isVip ? <VipBadge /> : null}
          </View>
          <View style={styles.waitRow}>
            <ClockIcon size={13} color={pink} />
            <Text style={styles.waitText}>
              {waitText} | Level {item.level}
            </Text>
          </View>
        </View>
      </View>
      <View style={[styles.actionBtn, calling && styles.actionBtnCalling]}>
        <Text style={styles.actionText}>{actionLabel}</Text>
      </View>
    </View>
  );
}

export function MissedCallsScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const {ms, isCompact} = useResponsive();
  const navigation = useNavigation();
  const [filter, setFilter] = useState<MissedFilter>('all');
  const [items, setItems] = useState<QueueCaller[]>([]);
  const [totalWaiting, setTotalWaiting] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [callingEntryId, setCallingEntryId] = useState<string | null>(null);
  const [autoCallingSec, setAutoCallingSec] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await callQueueService.list(50);
      setItems(result.items);
      setTotalWaiting(result.totalWaiting);
      const calling = result.items.find(item => item.status === 'calling');
      setCallingEntryId(calling?.id || null);
    } catch {
      // Keep previous list on transient errors — do not wipe the queue UI.
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
      void chatService.connect().catch(() => undefined);
      return undefined;
    }, [load]),
  );

  // Refresh wait labels every 30s so "Waited X Mins ago" stays accurate.
  useEffect(() => {
    const id = setInterval(() => {
      setItems(prev => [...prev]);
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!callingEntryId) {
      setAutoCallingSec(null);
      return;
    }
    setAutoCallingSec(4);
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
  }, [callingEntryId]);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      try {
        await chatService.connect();
        unsubscribe = await chatService.onEvent(
          'queue:update',
          (raw: unknown) => {
            if (!active || !raw || typeof raw !== 'object') {
              return;
            }
            const payload = raw as Record<string, unknown>;
            const type = String(payload.type || '');
            const entryId = String(payload.entryId || '');

            if (type === 'joined') {
              const entry = payload.entry;
              if (entry && typeof entry === 'object') {
                const mapped: QueueCaller = {
                  id: String((entry as {id?: string}).id || ''),
                  callerId: String((entry as {callerId?: string}).callerId || ''),
                  name: String((entry as {name?: string}).name || 'Caller'),
                  avatarUrl: String(
                    (entry as {avatarUrl?: string}).avatarUrl || '',
                  ),
                  isVip: Boolean((entry as {isVip?: boolean}).isVip),
                  level: Number((entry as {level?: number}).level || 1),
                  waitedLabel: String(
                    (entry as {waitedLabel?: string}).waitedLabel ||
                      'Waited just now',
                  ),
                  rank: 0,
                  reason: (entry as {reason?: string}).reason
                    ? String((entry as {reason?: string}).reason)
                    : undefined,
                  status: String(
                    (entry as {status?: string}).status || 'waiting',
                  ),
                  callId: (entry as {callId?: string}).callId
                    ? String((entry as {callId?: string}).callId)
                    : null,
                  createdAt: (entry as {createdAt?: string}).createdAt
                    ? String((entry as {createdAt?: string}).createdAt)
                    : undefined,
                };
                if (mapped.id) {
                  setItems(prev => {
                    const without = prev.filter(item => item.id !== mapped.id);
                    const next = [...without, mapped]
                      .sort((a, b) => {
                        if (a.isVip !== b.isVip) {
                          return a.isVip ? -1 : 1;
                        }
                        return 0;
                      })
                      .map((item, index) => ({...item, rank: index + 1}));
                    setTotalWaiting(next.length);
                    return next;
                  });
                  return;
                }
              }
              void load();
              return;
            }

            if (type === 'calling' && entryId) {
              setCallingEntryId(entryId);
              setItems(prev => {
                const exists = prev.some(item => item.id === entryId);
                if (!exists) {
                  void load();
                  return prev;
                }
                return prev.map(item =>
                  item.id === entryId
                    ? {
                        ...item,
                        status: 'calling',
                        callId: payload.callId
                          ? String(payload.callId)
                          : item.callId,
                      }
                    : item,
                );
              });
              return;
            }

            if ((type === 'left' || type === 'fulfilled') && entryId) {
              setCallingEntryId(prev => (prev === entryId ? null : prev));
              setItems(prev => {
                const next = prev
                  .filter(item => item.id !== entryId)
                  .map((item, index) => ({...item, rank: index + 1}));
                setTotalWaiting(next.length);
                return next;
              });
            }
          },
        );
      } catch {
        /* REST still works */
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [load]);

  const data = useMemo(() => {
    if (filter === 'vip') {
      return items.filter(item => item.isVip);
    }
    if (filter === 'recent') {
      return [...items].sort((a, b) => a.rank - b.rank);
    }
    return items;
  }, [filter, items]);

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable style={styles.headerBtn} onPress={() => navigation.goBack()}>
          <BackIcon size={22} color={callsColors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Missed Calls</Text>
        <View style={styles.headerBtn} />
      </View>

      <View
        style={[
          styles.content,
          {paddingHorizontal: isCompact ? 14 : ms(16)},
        ]}>
        <View style={styles.waitingBanner}>
          <Text style={styles.waitingLabel}>Total Waiting</Text>
          <Text style={styles.waitingCount}>{totalWaiting}</Text>
        </View>

        <View style={styles.filters}>
          {FILTERS.map(item => {
            const active = filter === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setFilter(item.id)}
                style={[styles.chip, active && styles.chipActive]}>
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={purple} style={{marginTop: 28}} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
              tintColor={purple}
              colors={[purple]}
            />
          }
          contentContainerStyle={{
            paddingHorizontal: isCompact ? 14 : ms(16),
            paddingBottom: insets.bottom + 28,
            gap: 14,
            flexGrow: 1,
            paddingTop: 4,
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>No callers waiting right now</Text>
          }
          renderItem={({item}) => {
            const isCalling =
              callingEntryId === item.id || item.status === 'calling';
            return (
              <WaitingCard
                item={item}
                calling={isCalling}
                autoCallingSec={isCalling ? autoCallingSec : null}
              />
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F3F4F6',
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
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  content: {
    paddingBottom: 8,
  },
  waitingBanner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  waitingLabel: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '700',
  },
  waitingCount: {
    color: pink,
    fontSize: 28,
    fontWeight: '800',
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: purple,
    borderColor: purple,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EEF0F3',
    shadowColor: '#111827',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 3},
    elevation: 2,
  },
  rank: {
    position: 'absolute',
    right: 14,
    top: 12,
    fontSize: 14,
    fontWeight: '800',
    color: pink,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    paddingRight: 28,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E5E7EB',
  },
  cardCopy: {flex: 1, minWidth: 0},
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  vipBadge: {
    backgroundColor: gold,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  vipText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#111827',
  },
  waitRow: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  waitText: {
    fontSize: 12,
    color: pink,
    fontWeight: '700',
  },
  actionBtn: {
    backgroundColor: purple,
    borderRadius: 12,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnCalling: {
    backgroundColor: purple,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },
});

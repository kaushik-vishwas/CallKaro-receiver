import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useScreenInsets} from '@shared/hooks';
import {
  BackIcon,
  ChevronRightIcon,
  CrownIcon,
  TrophyIcon,
} from '@shared/components/icons';
import {
  LeaderboardEntry,
  LeaderboardPayload,
  leaderboardService,
} from '../services/leaderboard.service';

const accent = '#FF2D78';
const purple = '#9F2FF7';

function Avatar({
  uri,
  size,
  borderColor,
}: {
  uri?: string;
  size: number;
  borderColor?: string;
}) {
  if (uri) {
    return (
      <Image
        source={{uri}}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: borderColor ? 2.5 : 0,
          borderColor: borderColor || 'transparent',
          backgroundColor: '#E5E7EB',
        }}
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#E5E7EB',
        borderWidth: borderColor ? 2.5 : 0,
        borderColor: borderColor || 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{fontWeight: '800', color: '#6B7280'}}>?</Text>
    </View>
  );
}

function PodiumSlot({
  entry,
  place,
}: {
  entry?: LeaderboardEntry;
  place: 1 | 2 | 3;
}) {
  const heights = {1: 88, 2: 64, 3: 52};
  const colors = {1: '#F5C542', 2: '#D9A8FC', 3: '#D6A574'};
  const avatarSize = place === 1 ? 72 : 58;

  return (
    <View style={styles.podiumSlot}>
      {place === 1 ? (
        <View style={styles.crownWrap}>
          <CrownIcon size={20} color="#E8B923" />
        </View>
      ) : (
        <View style={{height: 22}} />
      )}
      <Avatar uri={entry?.avatarUrl} size={avatarSize} borderColor={colors[place]} />
      <Text style={styles.podiumName} numberOfLines={1}>
        {entry?.name || '—'}
      </Text>
      <Text style={styles.podiumPoints}>{entry?.points ?? 0}</Text>
      <View
        style={[
          styles.pedestal,
          {
            height: heights[place],
            backgroundColor: colors[place],
          },
        ]}>
        <Text style={styles.pedestalRank}>#{place}</Text>
      </View>
    </View>
  );
}

export function LeaderboardScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const [board, setBoard] = useState<LeaderboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await leaderboardService.getLeaderboard(20);
      setBoard(data);
    } catch {
      setBoard(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const goGuidelines = () => {
    (navigation as {navigate: (n: string) => void}).navigate(
      ROUTE_NAMES.RANK_IMPROVEMENT,
    );
  };

  const goVipEligibility = () => {
    (navigation as {navigate: (n: string) => void}).navigate(
      ROUTE_NAMES.VIP_ELIGIBILITY,
    );
  };

  const first = board?.podium?.[0];
  const second = board?.podium?.[1];
  const third = board?.podium?.[2];
  const list = (board?.entries || []).filter(e => e.rank > 3);
  const me = board?.me;
  const previousRank = board?.previousRank ?? null;
  const currentRank = board?.currentRank ?? me?.rank ?? null;

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable style={styles.headerBtn} onPress={() => navigation.goBack()}>
          <BackIcon size={22} color="#111827" />
        </Pressable>
        <Text style={styles.headerTitle}>Leaderboard</Text>
        <View style={styles.headerBtn} />
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={accent} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
            />
          }
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 28,
          }}>
          <Pressable onPress={goVipEligibility}>
            <LinearGradient
              colors={['#9F2FF7', '#EC4899']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.moveCard}>
              <View style={styles.moveIcon}>
                <TrophyIcon size={20} color="#fff" />
              </View>
              <View style={styles.moveCopy}>
                {board?.movedUp && previousRank != null ? (
                  <>
                    <Text style={styles.moveEyebrow}>YOU MOVED UP</Text>
                    <Text style={styles.moveTitle}>
                      Rank #{previousRank} → #{currentRank}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.moveEyebrow}>YOUR RANK</Text>
                    <Text style={styles.moveTitle}>
                      Rank #{currentRank ?? '—'}
                    </Text>
                  </>
                )}
              </View>
            </LinearGradient>
          </Pressable>

          <View style={styles.podiumRow}>
            <PodiumSlot entry={second} place={2} />
            <PodiumSlot entry={first} place={1} />
            <PodiumSlot entry={third} place={3} />
          </View>

          <View style={styles.listCard}>
            {me ? (
              <View style={styles.youCard}>
                <Text style={styles.youRank}>#{me.rank}</Text>
                <Avatar uri={me.avatarUrl} size={40} borderColor={accent} />
                <Text style={styles.youName} numberOfLines={1}>
                  {me.name} · You
                </Text>
                <Text style={styles.youPoints}>{me.points}</Text>
              </View>
            ) : null}

            {list.map(entry => {
              const isYou = entry.id === me?.id;
              return (
                <View
                  key={entry.id}
                  style={[styles.row, isYou && styles.rowYou]}>
                  <Text style={styles.rowRank}>#{entry.rank}</Text>
                  <Avatar
                    uri={entry.avatarUrl}
                    size={36}
                    borderColor={isYou ? accent : undefined}
                  />
                  <Text style={styles.rowName} numberOfLines={1}>
                    {entry.name}
                    {isYou ? ' · You' : ''}
                  </Text>
                  <Text style={styles.rowPoints}>{entry.points}</Text>
                </View>
              );
            })}
          </View>

          <Pressable style={styles.guidelinesBanner} onPress={goGuidelines}>
            <Text style={styles.footerLabel}>How to Improve your Rank</Text>
            <View style={styles.guidelinesLink}>
              <Text style={styles.link}>Guidelines</Text>
              <ChevronRightIcon size={16} color={accent} />
            </View>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#FFFFFF'},
  loading: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 8,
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
  moveCard: {
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  moveIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moveCopy: {
    flex: 1,
  },
  moveEyebrow: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  moveTitle: {
    marginTop: 2,
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 18,
    minHeight: 220,
  },
  podiumSlot: {
    flex: 1,
    alignItems: 'center',
    maxWidth: 120,
  },
  crownWrap: {marginBottom: 4},
  podiumName: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  podiumPoints: {
    marginTop: 2,
    marginBottom: 8,
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
  },
  pedestal: {
    width: '100%',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pedestalRank: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
  },
  youCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: accent,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 4,
  },
  youRank: {fontSize: 14, fontWeight: '800', color: accent, width: 36},
  youName: {flex: 1, fontSize: 14, fontWeight: '800', color: accent},
  youPoints: {fontSize: 13, fontWeight: '700', color: purple},
  listCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 8,
    paddingBottom: 4,
    marginHorizontal: -4,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  rowYou: {
    backgroundColor: '#FFF1F7',
    borderRadius: 12,
    borderBottomWidth: 0,
  },
  rowRank: {width: 36, fontSize: 13, fontWeight: '800', color: '#6B7280'},
  rowName: {flex: 1, fontSize: 14, fontWeight: '700', color: '#111827'},
  rowPoints: {fontSize: 12, fontWeight: '700', color: '#9CA3AF'},
  guidelinesBanner: {
    marginTop: 16,
    marginHorizontal: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF0F5',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  footerLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '400',
    color: '#333C4E',
    paddingRight: 12,
  },
  guidelinesLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  link: {
    fontSize: 13,
    fontWeight: '600',
    color: accent,
  },
});

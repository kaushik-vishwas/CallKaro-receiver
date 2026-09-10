import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useScreenInsets} from '@shared/hooks';
import {BackIcon} from '@shared/components/icons';
import {
  RANK_TIPS_FALLBACK,
  RankTip,
  leaderboardService,
} from '../services/leaderboard.service';

const accent = '#FF2D78';

export function RankImprovementScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const [tips, setTips] = useState<RankTip[]>(RANK_TIPS_FALLBACK);
  const [currentRank, setCurrentRank] = useState<number | null>(null);
  const [level, setLevel] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await leaderboardService.getRankTips();
      setTips(data.tips?.length ? data.tips : RANK_TIPS_FALLBACK);
      setCurrentRank(data.currentRank);
      setLevel(data.level || 1);
    } catch {
      setTips(RANK_TIPS_FALLBACK);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable style={styles.headerBtn} onPress={() => navigation.goBack()}>
          <BackIcon size={22} color="#111827" />
        </Pressable>
        <Text style={styles.headerTitle}>Rank Improvement Center</Text>
        <View style={styles.headerBtn} />
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={accent} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 28,
          }}>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Current Rank</Text>
            <Text style={styles.statusRank}>
              {currentRank != null ? `#${currentRank}` : '—'}
            </Text>
            <Text style={styles.statusLabel}>Level</Text>
            <Text style={styles.statusLevel}>Level {level}</Text>
          </View>

          <Text style={styles.sectionTitle}>How to Improve Rank</Text>

          {tips.map((tip, index) => (
            <View
              key={tip.id}
              style={[styles.tipRow, index < tips.length - 1 && styles.tipBorder]}>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipDesc}>{tip.description}</Text>
            </View>
          ))}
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
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  statusCard: {
    marginTop: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#FFB6D0',
    backgroundColor: '#fff',
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 22,
    shadowColor: '#FF2D78',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 4},
    elevation: 2,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  statusRank: {
    marginTop: 6,
    marginBottom: 14,
    fontSize: 42,
    fontWeight: '800',
    color: '#111827',
  },
  statusLevel: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  sectionTitle: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
    color: accent,
    marginBottom: 14,
  },
  tipRow: {
    paddingVertical: 14,
  },
  tipBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  tipDesc: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#6B7280',
  },
});

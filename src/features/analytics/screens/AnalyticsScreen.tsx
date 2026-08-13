import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {BackIcon, ChartIcon, ClockIcon, TrophyIcon} from '@shared/components/icons';
import {
  useFloatingTabBarMetrics,
  useResponsive,
  useScreenInsets,
} from '@shared/hooks';
import {
  analyticsService,
  AnalyticsPayload,
  AnalyticsRange,
} from '../services/analytics.service';

const bg = '#F5F5F7';
const card = '#FFFFFF';
const text = '#111827';
const muted = '#9CA3AF';
const meta = '#6B7280';
const accent = '#FF2D78';
const purple = '#7C3AED';
const barIdle = '#E8E8ED';

const RANGE_CHIPS: Array<{key: AnalyticsRange; label: string}> = [
  {key: '7d', label: '7D'},
  {key: '1m', label: '1M'},
  {key: '3m', label: '3M'},
];

function formatInr(amount: number): string {
  return `₹${Math.max(0, amount).toLocaleString('en-IN', {
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  })}`;
}

export function AnalyticsScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const insets = useScreenInsets();
  const {ms, isCompact} = useResponsive();
  const tabMetrics = useFloatingTabBarMetrics(insets.bottom);
  const [range, setRange] = useState<AnalyticsRange>('7d');
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (nextRange: AnalyticsRange, soft = false) => {
    if (soft) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);
    try {
      const payload = await analyticsService.get(nextRange);
      setData(payload);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load analytics',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load(range);
    }, [load, range]),
  );

  const series = data?.series || [];
  const max = useMemo(() => {
    const peak = Math.max(0, ...series.map(p => p.earningsInr));
    return peak > 0 ? peak : 1;
  }, [series]);

  const totalLabel = formatInr(data?.totalEarningsInr || 0);
  const metaLabel = `${formatInr(data?.totalEarningsInr || 0)} · ${
    data?.totalCalls || 0
  } calls`;

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void load(range, true);
            }}
            tintColor={purple}
          />
        }
        contentContainerStyle={{
          paddingHorizontal: isCompact ? 14 : ms(16),
          paddingBottom: tabMetrics.contentBottomPad,
        }}>
        <View style={styles.headerRow}>
          <Pressable
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            hitSlop={8}>
            <BackIcon size={22} color={text} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>
              INSIGHTS - {data?.rangeLabel || '…'}
            </Text>
            <Text style={styles.title}>Analytics</Text>
          </View>
          <View style={styles.rangeRow}>
            {RANGE_CHIPS.map(item => {
              const active = item.key === range;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setRange(item.key)}
                  style={[styles.rangeChip, active && styles.rangeChipActive]}>
                  <Text
                    style={[
                      styles.rangeChipText,
                      active && styles.rangeChipTextActive,
                    ]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {loading && !data ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={purple} size="large" />
          </View>
        ) : error && !data ? (
          <View style={styles.loadingWrap}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              style={styles.retryBtn}
              onPress={() => {
                void load(range);
              }}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.mainCard}>
              <View style={styles.mainTop}>
                <View style={styles.mainCopy}>
                  <Text style={styles.cardLabel}>TOTAL EARNINGS</Text>
                  <Text style={styles.mainAmount}>{totalLabel}</Text>
                  <Text style={styles.mainMeta}>{metaLabel}</Text>
                </View>
                <View style={styles.chartBtn}>
                  <ChartIcon size={22} color="#FFFFFF" />
                </View>
              </View>

              <View style={styles.barsRow}>
                {series.length === 0 ? (
                  <Text style={styles.emptyBars}>No earnings in this range</Text>
                ) : (
                  series.map(point => {
                    const height = Math.max(
                      10,
                      Math.round((point.earningsInr / max) * 120),
                    );
                    return (
                      <View key={point.key || point.label} style={styles.barCol}>
                        {point.isPeak && point.earningsInr > 0 ? (
                          <Text style={styles.peakValue}>
                            {formatInr(point.earningsInr)}
                          </Text>
                        ) : (
                          <View style={styles.peakValueSpacer} />
                        )}
                        <View
                          style={[
                            styles.bar,
                            {
                              height,
                              backgroundColor: point.isPeak ? accent : barIdle,
                            },
                          ]}
                        />
                        <Text
                          style={[
                            styles.barLabel,
                            point.isPeak && styles.barLabelPeak,
                          ]}>
                          {point.label}
                        </Text>
                      </View>
                    );
                  })
                )}
              </View>
            </View>

            <View style={styles.metricsRow}>
              <View style={styles.metricCard}>
                <View style={styles.metricLabelRow}>
                  <TrophyIcon size={14} color="#E8B923" />
                  <Text style={styles.cardLabel}>TOP EARNING DAY</Text>
                </View>
                <Text style={styles.metricValue}>
                  {data?.topEarningDay || '—'}
                </Text>
              </View>
              <View style={styles.metricCard}>
                <View style={styles.metricLabelRow}>
                  <View style={styles.clockWrap}>
                    <ClockIcon size={12} color={accent} />
                  </View>
                  <Text style={styles.cardLabel}>AVG DURATION</Text>
                </View>
                <Text style={styles.metricValue}>
                  {data?.avgDurationLabel || '0:00 min'}
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: bg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 18,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: muted,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: text,
  },
  rangeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  rangeChip: {
    minWidth: 40,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#E8E8ED',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  rangeChipActive: {
    backgroundColor: '#111827',
  },
  rangeChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: text,
  },
  rangeChipTextActive: {
    color: '#FFFFFF',
  },
  loadingWrap: {
    minHeight: 220,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  errorText: {
    color: meta,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  retryBtn: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  emptyBars: {
    flex: 1,
    textAlign: 'center',
    color: muted,
    fontSize: 13,
    fontWeight: '600',
    paddingVertical: 48,
  },
  mainCard: {
    backgroundColor: card,
    borderRadius: 22,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#111827',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 6},
    elevation: 2,
  },
  mainTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  mainCopy: {
    flex: 1,
    paddingRight: 12,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: muted,
  },
  mainAmount: {
    marginTop: 8,
    fontSize: 34,
    fontWeight: '800',
    color: text,
  },
  mainMeta: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '500',
    color: meta,
  },
  chartBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 6,
    minHeight: 160,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  peakValue: {
    fontSize: 11,
    fontWeight: '800',
    color: text,
    marginBottom: 6,
  },
  peakValueSpacer: {
    height: 20,
    marginBottom: 6,
  },
  bar: {
    width: '70%',
    maxWidth: 28,
    borderRadius: 8,
  },
  barLabel: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '600',
    color: muted,
  },
  barLabelPeak: {
    color: accent,
    fontWeight: '800',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: card,
    borderRadius: 18,
    padding: 16,
    shadowColor: '#111827',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 1,
  },
  metricLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  clockWrap: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFE4F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    color: text,
  },
});

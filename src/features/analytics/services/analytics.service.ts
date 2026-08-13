import {apiClient} from '@services/api/client';

export type AnalyticsRange = '7d' | '1m' | '3m';

export type AnalyticsSeriesPoint = {
  key: string;
  label: string;
  earningsInr: number;
  calls: number;
  isPeak: boolean;
};

export type AnalyticsPayload = {
  range: AnalyticsRange;
  rangeLabel: string;
  totalEarningsInr: number;
  coins: number;
  totalCalls: number;
  avgDurationLabel: string;
  avgDurationMinutes: number;
  topEarningDay: string;
  topEarningDayShort: string;
  peakEarningsInr: number;
  series: AnalyticsSeriesPoint[];
};

type Envelope = AnalyticsPayload & {data?: AnalyticsPayload};

function unwrap(payload: Envelope): AnalyticsPayload {
  return (payload.data ?? payload) as AnalyticsPayload;
}

function mapSeries(rows: unknown): AnalyticsSeriesPoint[] {
  if (!Array.isArray(rows)) {
    return [];
  }
  return rows.map(row => {
    const r = (row || {}) as Record<string, unknown>;
    return {
      key: String(r.key || r.label || ''),
      label: String(r.label || ''),
      earningsInr: Math.max(0, Number(r.earningsInr) || 0),
      calls: Math.max(0, Number(r.calls) || 0),
      isPeak: Boolean(r.isPeak),
    };
  });
}

export const analyticsService = {
  async get(range: AnalyticsRange = '7d'): Promise<AnalyticsPayload> {
    const {data} = await apiClient.get<Envelope>(
      `/receiver/analytics?range=${encodeURIComponent(range)}`,
    );
    const payload = unwrap(data);
    return {
      range: (payload.range as AnalyticsRange) || range,
      rangeLabel: String(payload.rangeLabel || ''),
      totalEarningsInr: Math.max(0, Number(payload.totalEarningsInr) || 0),
      coins: Math.max(0, Number(payload.coins) || 0),
      totalCalls: Math.max(0, Number(payload.totalCalls) || 0),
      avgDurationLabel: String(payload.avgDurationLabel || '0:00 min'),
      avgDurationMinutes: Math.max(0, Number(payload.avgDurationMinutes) || 0),
      topEarningDay: String(payload.topEarningDay || '—'),
      topEarningDayShort: String(payload.topEarningDayShort || '—'),
      peakEarningsInr: Math.max(0, Number(payload.peakEarningsInr) || 0),
      series: mapSeries(payload.series),
    };
  },
};

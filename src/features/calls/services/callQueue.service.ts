import {apiClient} from '@services/api/client';

export type QueueCaller = {
  id: string;
  callerId: string;
  name: string;
  avatarUrl: string;
  isVip: boolean;
  level: number;
  waitedLabel: string;
  rank: number;
  reason?: string;
  status?: string;
  callId?: string | null;
  createdAt?: string;
  age?: number | null;
};

type QueueEnvelope = {
  items?: QueueCaller[];
  totalWaiting?: number;
  vipWaiting?: number;
  data?: {
    items?: QueueCaller[];
    totalWaiting?: number;
    vipWaiting?: number;
  };
};

function mapItem(row: Record<string, unknown>, fallbackRank: number): QueueCaller {
  return {
    id: String(row.id || ''),
    callerId: String(row.callerId || ''),
    name: String(row.name || 'Caller'),
    avatarUrl: String(row.avatarUrl || ''),
    isVip: Boolean(row.isVip),
    level: Number(row.level || 1),
    waitedLabel: String(row.waitedLabel || 'Waited just now'),
    rank: Number(row.rank || fallbackRank),
    reason: row.reason ? String(row.reason) : undefined,
    status: row.status ? String(row.status) : 'waiting',
    callId: row.callId ? String(row.callId) : null,
    createdAt: row.createdAt ? String(row.createdAt) : undefined,
  };
}

export const callQueueService = {
  async list(limit = 50): Promise<{
    items: QueueCaller[];
    totalWaiting: number;
    vipWaiting: number;
  }> {
    const {data} = await apiClient.get<QueueEnvelope>('/calls/queue', {
      params: {limit},
    });
    const raw = data.data?.items ?? data.items ?? [];
    const items = (Array.isArray(raw) ? raw : []).map((row, index) =>
      mapItem((row || {}) as Record<string, unknown>, index + 1),
    );
    return {
      items,
      totalWaiting: Number(
        data.data?.totalWaiting ?? data.totalWaiting ?? items.length,
      ),
      vipWaiting: Number(
        data.data?.vipWaiting ??
          data.vipWaiting ??
          items.filter(i => i.isVip).length,
      ),
    };
  },
};

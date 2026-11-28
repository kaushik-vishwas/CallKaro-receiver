import {apiClient} from '@services/api/client';
import {CallSession} from '../types/videoCalling.types';

type Envelope<T> = T & {data?: T};

function unwrap<T extends Record<string, unknown>>(
  payload: Envelope<T> | null | undefined,
): T {
  if (!payload || typeof payload !== 'object') {
    return {} as T;
  }
  return (payload.data ?? payload) as T;
}

function extractCalls(
  payload: Record<string, unknown>,
): Record<string, unknown>[] {
  const nested = payload.calls;
  if (Array.isArray(nested)) {
    return nested as Record<string, unknown>[];
  }
  const fromData = payload.data;
  if (fromData && typeof fromData === 'object') {
    const rows = (fromData as {calls?: unknown}).calls;
    if (Array.isArray(rows)) {
      return rows as Record<string, unknown>[];
    }
  }
  return [];
}

function mapCall(row: Record<string, unknown>): CallSession {
  const caller = (row.caller as Record<string, unknown>) || {};
  const receiver = (row.receiver as Record<string, unknown>) || {};
  return {
    id: String(row.id),
    callerId: String(row.callerId || ''),
    receiverId: String(row.receiverId || ''),
    status: String(row.status || 'ringing') as CallSession['status'],
    provider: String(row.provider || 'mock') as CallSession['provider'],
    providerPayload: (row.providerPayload as Record<string, unknown>) || {},
    coinRatePerMinute: Number(row.coinRatePerMinute || 0),
    receiverCoinsPerMinute: Number(row.receiverCoinsPerMinute || 0),
    baseCoinRatePerMinute:
      row.baseCoinRatePerMinute != null
        ? Number(row.baseCoinRatePerMinute)
        : undefined,
    isVipRate: Boolean(row.isVipRate),
    startedAt: row.startedAt ? String(row.startedAt) : undefined,
    connectedAt: row.connectedAt ? String(row.connectedAt) : null,
    endedAt: row.endedAt ? String(row.endedAt) : null,
    durationSeconds: Number(row.durationSeconds || 0),
    billedMinutes: Number(row.billedMinutes || 0),
    coinsCharged: Number(row.coinsCharged || 0),
    giftsCoinsCharged: Number(row.giftsCoinsCharged || 0),
    receiverGiftCoinsCredited: Number(row.receiverGiftCoinsCredited || 0),
    gifts: Array.isArray(row.gifts)
      ? (row.gifts as Record<string, unknown>[]).map(g => ({
          id: String(g.id || ''),
          giftId: String(g.giftId || ''),
          name: String(g.name || 'Gift'),
          emoji: String(g.emoji || '🎁'),
          category: String(g.category || ''),
          coins: Number(g.coins || 0),
          sentAt: g.sentAt ? String(g.sentAt) : undefined,
        }))
      : [],
    receiverCoinsCredited: Number(row.receiverCoinsCredited || 0),
    receiverEarningsInr: Number(row.receiverEarningsInr || 0),
    welcomeMinutesUsed: Number(row.welcomeMinutesUsed || 0),
    endReason: row.endReason ? String(row.endReason) : null,
    caller: {
      name: String(caller.name || 'Caller'),
      avatarUrl: caller.avatarUrl ? String(caller.avatarUrl) : undefined,
      age: caller.age != null ? Number(caller.age) : null,
      city: caller.city ? String(caller.city) : undefined,
      isVip: Boolean(caller.isVip || row.isVipRate),
    },
    receiver: {
      name: String(receiver.name || 'Receiver'),
      avatarUrl: receiver.avatarUrl ? String(receiver.avatarUrl) : undefined,
      age: receiver.age != null ? Number(receiver.age) : null,
    },
  };
}

export const callsRepository = {
  async get(callId: string): Promise<CallSession> {
    const {data} = await apiClient.get<Envelope<{call: Record<string, unknown>}>>(
      `/calls/${callId}`,
    );
    const payload = unwrap(data);
    return mapCall(payload.call || (payload as Record<string, unknown>));
  },

  async accept(callId: string): Promise<CallSession> {
    const {data} = await apiClient.post<Envelope<{call: Record<string, unknown>}>>(
      `/calls/${callId}/accept`,
      {},
    );
    const payload = unwrap(data);
    return mapCall(payload.call || (payload as Record<string, unknown>));
  },

  async reject(callId: string): Promise<CallSession> {
    const {data} = await apiClient.post<Envelope<{call: Record<string, unknown>}>>(
      `/calls/${callId}/reject`,
      {},
    );
    const payload = unwrap(data);
    return mapCall(payload.call || (payload as Record<string, unknown>));
  },

  async end(callId: string, reason?: string): Promise<CallSession> {
    const {data} = await apiClient.post<Envelope<{call: Record<string, unknown>}>>(
      `/calls/${callId}/end`,
      {reason},
    );
    const payload = unwrap(data);
    return mapCall(payload.call || (payload as Record<string, unknown>));
  },

  async heartbeat(callId: string): Promise<CallSession> {
    const {data} = await apiClient.post<Envelope<{call: Record<string, unknown>}>>(
      `/calls/${callId}/heartbeat`,
      {},
    );
    const payload = unwrap(data);
    return mapCall(payload.call || (payload as Record<string, unknown>));
  },

  async getActive(): Promise<CallSession | null> {
    const {data} = await apiClient.get<
      Envelope<{call?: Record<string, unknown> | null}>
    >('/calls/active');
    const payload = unwrap(data);
    const row = payload.call;
    if (!row || !row.id) {
      return null;
    }
    return mapCall(row);
  },

  async history(limit = 50): Promise<CallSession[]> {
    const {data} = await apiClient.get<Envelope<{calls: unknown[]}>>(
      '/calls/history',
      {params: {limit}},
    );
    const payload = unwrap(data);
    const rows = extractCalls(
      (data && typeof data === 'object' ? data : payload) as Record<
        string,
        unknown
      >,
    );
    return rows.map(row => mapCall(row));
  },

  mapWire(row: Record<string, unknown>): CallSession {
    return mapCall(row);
  },
};

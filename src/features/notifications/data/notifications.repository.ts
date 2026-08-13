import {apiClient} from '@services/api/client';
import {AppNotification} from '../types';

type Envelope<T> = T & {data?: T};

function unwrap<T extends Record<string, unknown>>(payload: Envelope<T>): T {
  return (payload.data ?? payload) as T;
}

function mapNotification(row: Record<string, unknown>): AppNotification {
  return {
    id: String(row.id),
    type: String(row.type || ''),
    title: String(row.title || 'Notification'),
    body: String(row.body || ''),
    data: (row.data as Record<string, unknown>) || {},
    read: Boolean(row.read),
    time: String(row.time || ''),
    createdAt: row.createdAt ? String(row.createdAt) : undefined,
  };
}

export const notificationsRepository = {
  async list(): Promise<{items: AppNotification[]; unreadCount: number}> {
    const {data} = await apiClient.get<
      Envelope<{notifications: unknown[]; unreadCount: number}>
    >('/notifications');
    const payload = unwrap(data);
    const rows = (payload.notifications as Record<string, unknown>[]) || [];
    return {
      items: rows.map(mapNotification),
      unreadCount: Number(payload.unreadCount || 0),
    };
  },

  async markRead(id: string): Promise<AppNotification> {
    const {data} = await apiClient.post<
      Envelope<{notification: Record<string, unknown>}>
    >(`/notifications/${id}/read`);
    const payload = unwrap(data);
    return mapNotification(
      payload.notification || (payload as Record<string, unknown>),
    );
  },

  async markAllRead(): Promise<{items: AppNotification[]; unreadCount: number}> {
    const {data} = await apiClient.post<
      Envelope<{notifications: unknown[]; unreadCount: number}>
    >('/notifications/read-all');
    const payload = unwrap(data);
    const rows = (payload.notifications as Record<string, unknown>[]) || [];
    return {
      items: rows.map(mapNotification),
      unreadCount: Number(payload.unreadCount || 0),
    };
  },

  async report(
    type:
      | 'withdraw_submitted'
      | 'withdraw_under_review'
      | 'withdraw_success'
      | 'withdraw_failed'
      | 'earnings_credit'
      | 'payment_received',
    extra?: {title?: string; body?: string; data?: Record<string, unknown>},
  ) {
    const {data} = await apiClient.post<
      Envelope<{notification: Record<string, unknown>}>
    >('/notifications/report', {
      type,
      ...extra,
    });
    const payload = unwrap(data);
    return mapNotification(
      payload.notification || (payload as Record<string, unknown>),
    );
  },

  mapWire(row: Record<string, unknown>): AppNotification {
    return mapNotification(row);
  },
};

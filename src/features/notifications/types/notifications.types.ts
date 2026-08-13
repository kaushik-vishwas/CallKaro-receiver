export type NotificationType =
  | 'new_message'
  | 'withdraw_submitted'
  | 'withdraw_under_review'
  | 'withdraw_success'
  | 'withdraw_failed'
  | 'earnings_credit'
  | 'payment_received'
  | 'gift_received'
  | 'missed_call'
  | 'admin_blocked'
  | 'admin_suspended'
  | 'admin_warned'
  | 'admin_activated'
  | 'level_up'
  | 'milestone_reached';

export type AppNotification = {
  id: string;
  type: NotificationType | string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  read: boolean;
  time: string;
  createdAt?: string;
};

export type NotificationsState = {
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  items: AppNotification[];
  unreadCount: number;
  error: string | null;
};

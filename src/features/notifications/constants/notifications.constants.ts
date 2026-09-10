export const notificationColors = {
  background: '#FAFAFA',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#9CA3AF',
  border: '#E5E7EB',
  primary: '#9F2FF7',
  unread: '#F8EEFF',
  badge: '#EF4444',
} as const;

export function iconForNotificationType(type: string): string {
  switch (type) {
    case 'new_message':
      return '💬';
    case 'withdraw_submitted':
    case 'withdraw_under_review':
      return '🏦';
    case 'withdraw_success':
      return '✅';
    case 'withdraw_failed':
      return '⚠️';
    case 'earnings_credit':
    case 'payment_received':
      return '💰';
    case 'gift_received':
      return '🎁';
    case 'missed_call':
      return '📞';
    case 'admin_blocked':
    case 'admin_suspended':
      return '🚫';
    case 'admin_warned':
      return '⚠️';
    case 'admin_activated':
      return '✅';
    case 'level_up':
      return '🏅';
    case 'milestone_reached':
      return '🎯';
    default:
      return '🔔';
  }
}

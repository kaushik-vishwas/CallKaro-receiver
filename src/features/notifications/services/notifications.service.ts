import {
  getChatSocket,
  onChatEvent,
} from '@services/realtime/chatSocket';
import {notificationsRepository} from '../data/notifications.repository';
import {AppNotification} from '../types';

export const notificationsService = {
  list: () => notificationsRepository.list(),
  markRead: (id: string) => notificationsRepository.markRead(id),
  markAllRead: () => notificationsRepository.markAllRead(),
  reportWithdrawSubmitted: (amountInr?: number) =>
    notificationsRepository.report('withdraw_submitted', {
      data: amountInr != null ? {amountInr} : {},
      body:
        amountInr != null
          ? `Your withdrawal of ₹${Number(amountInr).toLocaleString('en-IN')} was submitted for review.`
          : undefined,
    }),
  reportWithdrawUnderReview: (amountInr?: number) =>
    notificationsRepository.report('withdraw_under_review', {
      data: amountInr != null ? {amountInr} : {},
    }),
  reportWithdrawSuccess: (amountInr?: number) =>
    notificationsRepository.report('withdraw_success', {
      data: amountInr != null ? {amountInr} : {},
      body:
        amountInr != null
          ? `₹${Number(amountInr).toLocaleString('en-IN')} was transferred to your bank account.`
          : undefined,
    }),
  reportWithdrawFailed: (amountInr?: number) =>
    notificationsRepository.report('withdraw_failed', {
      data: amountInr != null ? {amountInr} : {},
      body:
        amountInr != null
          ? `Withdrawal of ₹${Number(amountInr).toLocaleString('en-IN')} failed. Please try again or contact support.`
          : undefined,
    }),
  mapWire: (row: Record<string, unknown>) =>
    notificationsRepository.mapWire(row),
  connect: () => getChatSocket(),
  onNew: (handler: (item: AppNotification) => void) =>
    onChatEvent('notification:new', (raw: unknown) => {
      if (!raw || typeof raw !== 'object') {
        return;
      }
      handler(notificationsRepository.mapWire(raw as Record<string, unknown>));
    }),
};

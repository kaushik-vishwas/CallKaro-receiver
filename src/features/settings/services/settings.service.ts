import {apiClient} from '@services/api/client';

export type NotificationPreferences = {
  incomingCallAlerts: boolean;
  callReminderAlerts: boolean;
  withdrawalUpdates: boolean;
  earningsUpdates: boolean;
  paymentNotifications: boolean;
};

type PrefEnvelope = {
  preferences?: NotificationPreferences;
  data?: {preferences?: NotificationPreferences};
  message?: string;
};

function pickPrefs(dto: PrefEnvelope): NotificationPreferences | null {
  return dto.preferences ?? dto.data?.preferences ?? null;
}

export const settingsService = {
  async changePassword(input: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) {
    await apiClient.post('/receiver/update-password', input);
  },

  async getNotificationPreferences(): Promise<NotificationPreferences> {
    const {data} = await apiClient.get<PrefEnvelope>(
      '/receiver/notification-preferences',
    );
    const prefs = pickPrefs(data);
    if (!prefs) {
      throw new Error('Failed to load notification preferences');
    }
    return prefs;
  },

  async updateNotificationPreferences(
    patch: Partial<NotificationPreferences>,
  ): Promise<NotificationPreferences> {
    const {data} = await apiClient.patch<PrefEnvelope>(
      '/receiver/notification-preferences',
      patch,
    );
    const prefs = pickPrefs(data);
    if (!prefs) {
      throw new Error('Failed to update notification preferences');
    }
    return prefs;
  },

  async requestAccountDeletion(reason: string) {
    const {data} = await apiClient.post<{message?: string}>(
      '/receiver/request-deletion',
      {reason},
    );
    return data.message || 'Account deletion requested.';
  },
};

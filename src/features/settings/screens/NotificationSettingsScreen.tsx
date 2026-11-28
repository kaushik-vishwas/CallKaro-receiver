import React, {useCallback, useState} from 'react';
import {ActivityIndicator, StatusBar, StyleSheet, Switch, Text, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {useFocusEffect} from '@react-navigation/native';
import {useScreenInsets} from '@shared/hooks';
import {
  NotificationPreferences,
  settingsService,
} from '../services/settings.service';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';

const DEFAULT_PREFS: NotificationPreferences = {
  incomingCallAlerts: true,
  callReminderAlerts: false,
  withdrawalUpdates: true,
  earningsUpdates: true,
  paymentNotifications: true,
};

type ToggleRow = {
  key: keyof NotificationPreferences;
  label: string;
};

export function NotificationSettingsScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_PREFS);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<keyof NotificationPreferences | null>(
    null,
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const next = await settingsService.getNotificationPreferences();
      setPrefs(next);
    } catch (error) {
      Alert.alert(
        'Notifications',
        error instanceof Error ? error.message : 'Could not load preferences',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onToggle = async (
    key: keyof NotificationPreferences,
    value: boolean,
  ) => {
    const previous = prefs;
    setPrefs({...prefs, [key]: value});
    setBusyKey(key);
    try {
      const next = await settingsService.updateNotificationPreferences({
        [key]: value,
      });
      setPrefs(next);
    } catch (error) {
      setPrefs(previous);
      Alert.alert(
        'Update failed',
        error instanceof Error ? error.message : 'Could not update preference',
      );
    } finally {
      setBusyKey(null);
    }
  };

  const renderGroup = (title: string, rows: ToggleRow[]) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>
        {rows.map((row, index) => (
          <View
            key={row.key}
            style={[styles.row, index < rows.length - 1 && styles.rowBorder]}>
            <Text style={styles.rowLabel}>{row.label}</Text>
            {busyKey === row.key ? (
              <ActivityIndicator color={settingsColors.primary} />
            ) : (
              <Switch
                value={prefs[row.key]}
                onValueChange={value => onToggle(row.key, value)}
                trackColor={{
                  false: settingsColors.trackOff,
                  true: settingsColors.primary,
                }}
                thumbColor="#fff"
              />
            )}
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <View style={[styles.root, {paddingBottom: insets.bottom}]}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title="Notifications Settings" />
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={settingsColors.primary} />
        </View>
      ) : (
        <View style={styles.content}>
          {renderGroup('CALLS', [
            {key: 'incomingCallAlerts', label: 'Incoming Call Alerts'},
            {key: 'callReminderAlerts', label: 'Call Reminder Alerts'},
          ])}
          {renderGroup('EARNINGS', [
            {key: 'withdrawalUpdates', label: 'Withdrawal Updates'},
            {key: 'earningsUpdates', label: 'Earnings Updates'},
            {key: 'paymentNotifications', label: 'Payment Notifications'},
          ])}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: settingsColors.background,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 16,
  },
  section: {
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: settingsColors.textMuted,
    marginBottom: 10,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: settingsColors.border,
    overflow: 'hidden',
  },
  row: {
    minHeight: 56,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: settingsColors.border,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: settingsColors.text,
    flex: 1,
    paddingRight: 12,
  },
});

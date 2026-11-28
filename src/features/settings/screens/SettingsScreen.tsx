import React from 'react';
import {Linking, Pressable, ScrollView, StatusBar, StyleSheet, Text, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch} from '@state/types';
import {logoutReceiver} from '@features/authentication/store/authentication.slice';
import {APP_NAME, APP_VERSION} from '@shared/constants';
import {useTranslation} from '@shared/i18n';
import {useScreenInsets} from '@shared/hooks';
import {
  BellIcon,
  ChevronRightIcon,
  HeadsetIcon,
  HelpIcon,
  IconProps,
  LanguageIcon,
  LockIcon,
  LogoutIcon,
  MoneyBagIcon,
  TrashIcon,
} from '@shared/components/icons';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';

type Row = {
  id: string;
  label: string;
  Icon: (props: IconProps) => React.JSX.Element;
  onPress: () => void;
};

export function SettingsScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const {t} = useTranslation();

  const go = (route: string) => {
    (navigation as {navigate: (name: string) => void}).navigate(route);
  };

  const accountRows: Row[] = [
    {
      id: 'password',
      label: t('settings.changePassword'),
      Icon: LockIcon,
      onPress: () => go(ROUTE_NAMES.CHANGE_PASSWORD),
    },
    {
      id: 'notifications',
      label: t('settings.notifications'),
      Icon: BellIcon,
      onPress: () => go(ROUTE_NAMES.NOTIFICATION_SETTINGS),
    },
    {
      id: 'refer',
      label: t('settings.refer'),
      Icon: MoneyBagIcon,
      onPress: () => go(ROUTE_NAMES.REFER_AND_EARN),
    },
    {
      id: 'language',
      label: t('settings.languageTranslator'),
      Icon: LanguageIcon,
      onPress: () => go(ROUTE_NAMES.CHANGE_LANGUAGE),
    },
  ];

  const supportRows: Row[] = [
    {
      id: 'terms',
      label: t('settings.terms'),
      Icon: HelpIcon,
      onPress: () => go(ROUTE_NAMES.TERMS_CONDITIONS),
    },
    {
      id: 'support',
      label: t('settings.support'),
      Icon: HeadsetIcon,
      onPress: () => go(ROUTE_NAMES.CONTACT_SUPPORT),
    },
    {
      id: 'delete',
      label: t('settings.delete'),
      Icon: TrashIcon,
      onPress: () => go(ROUTE_NAMES.DELETE_ACCOUNT),
    },
  ];

  const onLogout = () => {
    Alert.alert(t('settings.logout'), t('settings.logoutConfirm'), [
      {text: t('settings.cancel'), style: 'cancel'},
      {
        text: t('settings.logout'),
        style: 'destructive',
        onPress: () => {
          void dispatch(logoutReceiver());
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title={t('settings.title')} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {paddingBottom: insets.bottom + 28},
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {accountRows.map((row, index) => (
            <Pressable
              key={row.id}
              onPress={row.onPress}
              style={[
                styles.row,
                index < accountRows.length - 1 && styles.rowBorder,
              ]}>
              <View style={styles.rowLeft}>
                <row.Icon size={20} color={settingsColors.primary} />
                <Text style={styles.rowLabel}>{row.label}</Text>
              </View>
              <ChevronRightIcon size={18} color={settingsColors.textSecondary} />
            </Pressable>
          ))}
        </View>

        <View style={[styles.card, styles.cardGap]}>
          {supportRows.map((row, index) => (
            <Pressable
              key={row.id}
              onPress={row.onPress}
              style={[
                styles.row,
                index < supportRows.length - 1 && styles.rowBorder,
              ]}>
              <View style={styles.rowLeft}>
                <row.Icon size={20} color={settingsColors.primary} />
                <Text style={styles.rowLabel}>{row.label}</Text>
              </View>
              <ChevronRightIcon size={18} color={settingsColors.textSecondary} />
            </Pressable>
          ))}
        </View>

        <Pressable onPress={onLogout} style={[styles.card, styles.logoutCard]}>
          <View style={styles.logoutRow}>
            <View style={styles.rowLeft}>
              <LogoutIcon size={20} color={settingsColors.logout} />
              <Text style={[styles.rowLabel, styles.logoutText]}>
                {t('settings.logout')}
              </Text>
            </View>
          </View>
        </Pressable>

        <Pressable
          onPress={() => Linking.openURL('https://callkaro.app').catch(() => undefined)}
          style={styles.footer}>
          <Text style={styles.footerText}>
            {APP_NAME} · v{APP_VERSION}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: settingsColors.background,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: settingsColors.border,
    overflow: 'hidden',
  },
  cardGap: {
    marginTop: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    minHeight: 56,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: settingsColors.border,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 12,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: settingsColors.text,
    flexShrink: 1,
  },
  logoutCard: {
    marginTop: 14,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 56,
  },
  logoutText: {
    color: settingsColors.logout,
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: settingsColors.textSecondary,
  },
});

import React, {useCallback, useEffect} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch, useAppSelector} from '@state/types';
import {useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {
  iconForNotificationType,
  notificationColors,
} from '../constants/notifications.constants';
import {
  loadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  prependNotification,
} from '../store/notifications.slice';
import {notificationsService} from '../services/notifications.service';
import {AppNotification} from '../types';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;

function openNotification(
  navigation: NavigationProp,
  item: AppNotification,
) {
  const data = item.data || {};
  switch (item.type) {
    case 'new_message':
      if (data.conversationId) {
        navigation.navigate(ROUTE_NAMES.CHAT, {
          conversationId: String(data.conversationId),
          name: data.callerName ? String(data.callerName) : undefined,
        });
      } else {
        navigation.navigate(ROUTE_NAMES.MAIN_TABS, {
          screen: ROUTE_NAMES.CHAT_TAB,
        });
      }
      break;
    case 'missed_call':
      navigation.navigate(ROUTE_NAMES.MAIN_TABS, {
        screen: ROUTE_NAMES.CALLS_TAB,
      });
      break;
    case 'withdraw_submitted':
    case 'withdraw_under_review':
    case 'withdraw_success':
    case 'withdraw_failed':
    case 'earnings_credit':
    case 'payment_received':
    case 'gift_received':
      navigation.navigate(ROUTE_NAMES.MAIN_TABS, {
        screen: ROUTE_NAMES.EARNINGS_TAB,
      });
      break;
    case 'level_up':
    case 'milestone_reached':
      navigation.navigate(ROUTE_NAMES.MAIN_TABS, {
        screen: ROUTE_NAMES.PROFILE_TAB,
      });
      break;
    case 'admin_blocked':
    case 'admin_suspended':
    case 'admin_warned':
    case 'admin_activated':
      navigation.navigate(ROUTE_NAMES.CONTACT_SUPPORT);
      break;
    default:
      break;
  }
}

export function NotificationsScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const {items, status, unreadCount, error} = useAppSelector(
    state => state.notifications,
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(loadNotifications());
    }, [dispatch]),
  );

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    (async () => {
      try {
        await notificationsService.connect();
        unsubscribe = await notificationsService.onNew(item => {
          if (active) {
            dispatch(prependNotification(item));
          }
        });
      } catch {
        // REST list still works
      }
    })();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [dispatch]);

  const onPressItem = async (item: AppNotification) => {
    if (!item.read) {
      dispatch(markNotificationRead(item.id));
    }
    openNotification(navigation, item);
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" backgroundColor={notificationColors.card} />
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          style={styles.headerBtn}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>{t('notifications.title')}</Text>
        <Pressable
          hitSlop={10}
          style={styles.headerBtn}
          onPress={() => {
            if (unreadCount > 0) {
              dispatch(markAllNotificationsRead());
            }
          }}>
          <Text style={styles.markAll}>
            {unreadCount > 0 ? t('notifications.markAll') : ''}
          </Text>
        </Pressable>
      </View>

      {status === 'loading' && items.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={notificationColors.primary} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 24,
            flexGrow: 1,
          }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.empty}>
                {error || t('notifications.empty')}
              </Text>
            </View>
          }
          renderItem={({item}) => (
            <Pressable
              style={[styles.card, !item.read && styles.cardUnread]}
              onPress={() => onPressItem(item)}>
              <View style={styles.iconWrap}>
                <Text style={styles.icon}>
                  {iconForNotificationType(item.type)}
                </Text>
              </View>
              <View style={styles.copy}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.cardBody} numberOfLines={2}>
                  {item.body}
                </Text>
              </View>
              <View style={styles.meta}>
                {!item.read ? <View style={styles.dot} /> : null}
                <Text style={styles.time}>{item.time}</Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: notificationColors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 10,
    backgroundColor: notificationColors.card,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: notificationColors.border,
  },
  headerBtn: {
    minWidth: 64,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: {
    fontSize: 32,
    lineHeight: 34,
    color: notificationColors.text,
    fontWeight: '300',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
    color: notificationColors.text,
  },
  markAll: {
    fontSize: 12,
    fontWeight: '700',
    color: notificationColors.primary,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 48,
    paddingHorizontal: 24,
  },
  empty: {
    textAlign: 'center',
    color: notificationColors.muted,
    fontSize: 14,
    fontWeight: '500',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: notificationColors.card,
    borderRadius: 14,
    padding: 14,
    marginTop: 10,
  },
  cardUnread: {
    backgroundColor: notificationColors.unread,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: notificationColors.text,
  },
  cardBody: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: '#6B7280',
    fontWeight: '500',
  },
  meta: {
    alignItems: 'flex-end',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: notificationColors.badge,
  },
  time: {
    fontSize: 11,
    color: notificationColors.muted,
    fontWeight: '600',
  },
});

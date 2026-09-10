import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {BackIcon} from '@shared/components/icons';
import {useResponsive, useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {ChatPreview} from '../constants/chatData';
import {chatService} from '../services/chat.service';

const purple = '#9F2FF7';
const text = '#111827';
const muted = '#9CA3AF';
const bg = '#F5F5F7';

function ChatRow({
  item,
  onPress,
  sayHello,
}: {
  item: ChatPreview;
  onPress: () => void;
  sayHello: string;
}) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.avatarWrap}>
        <Image source={{uri: item.avatarUrl}} style={styles.avatar} />
        {item.online ? (
          <View style={styles.onlineDot} pointerEvents="none" />
        ) : null}
      </View>
      <View style={styles.copy}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text
          style={[styles.preview, item.online && styles.previewOnline]}
          numberOfLines={1}>
          {item.online ? 'Online' : item.preview || sayHello}
        </Text>
      </View>
      <View style={styles.meta}>
        {item.unread > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {item.unread > 99 ? '99+' : item.unread}
            </Text>
          </View>
        ) : (
          <View style={styles.badgeSpacer} />
        )}
        <Text style={styles.time}>{item.time}</Text>
      </View>
    </Pressable>
  );
}

export function ChatListScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const {ms, isCompact} = useResponsive();
  const navigation = useNavigation();
  const {t} = useTranslation();
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (soft = false) => {
    let settled = false;
    const safety = setTimeout(() => {
      if (!settled) {
        setLoading(false);
        setError(prev => prev || t('chat.timeout'));
      }
    }, 12_000);
    try {
      if (!soft) {
        setError(null);
      }
      await chatService.connect().catch(() => undefined);
      await chatService.startPresence().catch(() => undefined);
      const rows = await chatService.listConversations();
      // REST is authoritative on each poll (includes chatLastSeenAt).
      setChats(rows);
      setError(null);
    } catch (err) {
      if (!soft) {
        setError(err instanceof Error ? err.message : t('chat.loadError'));
      }
    } finally {
      settled = true;
      clearTimeout(safety);
      setLoading(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      void load(false);
      void chatService.startPresence().catch(() => undefined);
      const id = setInterval(() => {
        void load(true);
      }, 5_000);
      return () => clearInterval(id);
    }, [load]),
  );

  useEffect(() => {
    let active = true;
    let unsubscribeUpdated: (() => void) | undefined;
    let unsubscribePresence: (() => void) | undefined;

    (async () => {
      try {
        await chatService.connect();
        unsubscribeUpdated = await chatService.onEvent(
          'conversation:updated',
          (row: unknown) => {
            if (!active || !row || typeof row !== 'object') {
              return;
            }
            const next = chatService.mapWireConversation(
              row as Record<string, unknown>,
            );
            setChats(prev => {
              const without = prev.filter(item => item.id !== next.id);
              return [next, ...without];
            });
          },
        );
        unsubscribePresence = await chatService.onEvent(
          'presence:update',
          (raw: unknown) => {
            if (!active || !raw || typeof raw !== 'object') {
              return;
            }
            const payload = raw as Record<string, unknown>;
            const conversationId = String(payload.conversationId || '');
            if (!conversationId) {
              return;
            }
            const online =
              payload.online === true || payload.status === 'online';
            setChats(prev =>
              prev.map(item =>
                item.id === conversationId ? {...item, online} : item,
              ),
            );
          },
        );
      } catch {
        // REST still works
      }
    })();

    return () => {
      active = false;
      unsubscribeUpdated?.();
      unsubscribePresence?.();
    };
  }, []);

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        {navigation.canGoBack() ? (
          <Pressable
            style={styles.headerBtn}
            onPress={() => navigation.goBack()}>
            <BackIcon size={22} color={text} />
          </Pressable>
        ) : (
          <View style={styles.headerBtn} />
        )}
        <Text style={styles.headerTitle}>{t('chat.title')}</Text>
        <View style={styles.headerBtn} />
      </View>

      {loading && chats.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={purple} />
        </View>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: isCompact ? 14 : ms(16),
            paddingBottom: insets.bottom + 100,
            gap: 12,
            paddingTop: 4,
            flexGrow: 1,
          }}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>{error || t('chat.empty')}</Text>
            </View>
          }
          renderItem={({item}) => (
            <ChatRow
              item={item}
              sayHello={t('chat.sayHello')}
              onPress={() => {
                const parent = navigation.getParent();
                if (parent) {
                  parent.navigate(ROUTE_NAMES.CHAT as never, {
                    conversationId: item.id,
                    name: item.name,
                    avatarUrl: item.avatarUrl,
                    online: item.online,
                  } as never);
                } else {
                  (
                    navigation as {navigate: (n: string, p?: object) => void}
                  ).navigate(ROUTE_NAMES.CHAT, {
                    conversationId: item.id,
                    name: item.name,
                    avatarUrl: item.avatarUrl,
                    online: item.online,
                  });
                }
              }}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  headerBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: text,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  emptyText: {
    textAlign: 'center',
    color: muted,
    fontSize: 14,
    fontWeight: '500',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
    shadowColor: '#111827',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 1,
  },
  avatarWrap: {
    width: 56,
    height: 56,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E5E7EB',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#22C55E',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: text,
  },
  preview: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '500',
    color: muted,
  },
  previewOnline: {
    color: '#16A34A',
    fontWeight: '700',
  },
  meta: {
    alignItems: 'flex-end',
    gap: 6,
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: purple,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeSpacer: {
    height: 20,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  time: {
    fontSize: 11,
    fontWeight: '600',
    color: muted,
  },
});

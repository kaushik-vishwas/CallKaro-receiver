import React, {useCallback, useEffect, useRef, useState} from 'react';
import {ActivityIndicator, Dimensions, FlatList, Image, Keyboard, Modal, Platform, Pressable, StatusBar, StyleSheet, Text, TextInput, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {MainStackParamList} from '@app/navigation/types';
import {
  BackIcon,
  ChevronDownIcon,
  CloseIcon,
  DoubleCheckIcon,
  EmojiIcon,
  MoreVerticalIcon,
  PhoneIcon,
  SendIcon,
  ShieldIcon,
} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {
  chatService,
  ReceiverChatMessage,
} from '../services/chat.service';

const purple = '#9F2FF7';
const pink = '#FF2D78';
const sentBg = '#F3E8FF';
const recvBg = '#F3F4F6';
const text = '#111827';
const muted = '#9CA3AF';
const danger = '#EF4444';

const REPORT_REASONS = [
  'Spam',
  'Fake profile',
  'Inappropriate content',
  'Harassment',
  'Other',
] as const;

type ReportReason = (typeof REPORT_REASONS)[number];

function makeClientId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const TYPING_IDLE_MS = 1600;
const PEER_TYPING_HOLD_MS = 3000;

export function ChatScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<MainStackParamList, typeof ROUTE_NAMES.CHAT>>();
  const listRef = useRef<FlatList<ReceiverChatMessage>>(null);
  const typingIdleRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const peerTypingHoldRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);
  const conversationId = route.params?.conversationId;

  const name = route.params?.name || 'Caller';
  const avatarUrl =
    route.params?.avatarUrl ||
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop';
  const [online, setOnline] = useState(Boolean(route.params?.online));

  const [messages, setMessages] = useState<ReceiverChatMessage[]>([]);
  const [loading, setLoading] = useState(Boolean(conversationId));
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState('');
  const [peerTyping, setPeerTyping] = useState(false);
  const [keyboardPad, setKeyboardPad] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reasonOpen, setReasonOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [issue, setIssue] = useState('');
  const [successVisible, setSuccessVisible] = useState(false);
  const [blockedByMe, setBlockedByMe] = useState(false);
  const [moderationBusy, setModerationBusy] = useState(false);

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({animated: true});
    });
  }, []);

  const upsertMessage = useCallback(
    (incoming: ReceiverChatMessage, clientId?: string) => {
      setMessages(prev => {
        if (clientId) {
          const replaced = prev.map(item =>
            item.id === clientId ? incoming : item,
          );
          if (
            replaced.some(
              item => item.id === incoming.id || item.id === clientId,
            )
          ) {
            return replaced.filter(
              (item, index, arr) =>
                arr.findIndex(row => row.id === item.id) === index,
            );
          }
        }
        if (prev.some(item => item.id === incoming.id)) {
          return prev;
        }
        return [...prev, incoming];
      });
    },
    [],
  );

  const stopTyping = useCallback(() => {
    if (!conversationId) {
      return;
    }
    if (typingIdleRef.current) {
      clearTimeout(typingIdleRef.current);
      typingIdleRef.current = null;
    }
    if (isTypingRef.current) {
      isTypingRef.current = false;
      chatService.emitTyping(conversationId, false).catch(() => undefined);
    }
  }, [conversationId]);

  const onDraftChange = useCallback(
    (value: string) => {
      setDraft(value);
      if (!conversationId) {
        return;
      }
      if (!value.trim()) {
        stopTyping();
        return;
      }
      if (!isTypingRef.current) {
        isTypingRef.current = true;
        chatService.emitTyping(conversationId, true).catch(() => undefined);
      }
      if (typingIdleRef.current) {
        clearTimeout(typingIdleRef.current);
      }
      typingIdleRef.current = setTimeout(() => {
        stopTyping();
      }, TYPING_IDLE_MS);
    },
    [conversationId, stopTyping],
  );

  useEffect(() => {
    if (!successVisible) {
      return;
    }
    const timer = setTimeout(() => setSuccessVisible(false), 2800);
    return () => clearTimeout(timer);
  }, [successVisible]);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    const applyPad = (e: {endCoordinates?: {height?: number; screenY?: number}}) => {
      // Window overlap: ~0 after adjustResize; full keyboard when resize is disabled
      // (edge-to-edge). Keep enough clearance for Android IME suggestion/toolbar row.
      const winH = Dimensions.get('window').height;
      const screenH = Dimensions.get('screen').height;
      const screenY = Number(e?.endCoordinates?.screenY);
      const kbH = Math.max(0, Number(e?.endCoordinates?.height) || 0);
      const overlap = Number.isFinite(screenY)
        ? Math.max(0, Math.round(winH - screenY))
        : 0;
      const windowResized = winH < screenH - 100;
      // Suggestion strip / IME chrome often sits a bit above reported keyboard top.
      const imeClearance = 52;

      let pad: number;
      if (windowResized) {
        pad = Math.max(overlap, imeClearance);
      } else {
        pad = Math.max(overlap, kbH) + imeClearance;
      }
      setKeyboardPad(pad);
    };

    const showSub = Keyboard.addListener(showEvent, e => {
      setKeyboardOpen(true);
      applyPad(e);
      scrollToEnd();
      if (Platform.OS === 'android') {
        timers.push(
          setTimeout(() => {
            applyPad(e);
            scrollToEnd();
          }, 80),
          setTimeout(() => {
            applyPad(e);
            scrollToEnd();
          }, 280),
        );
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      setKeyboardOpen(false);
      setKeyboardPad(0);
    });
    return () => {
      timers.forEach(clearTimeout);
      showSub.remove();
      hideSub.remove();
    };
  }, [scrollToEnd]);

  useEffect(() => {
    if (!conversationId) {
      setLoading(false);
      return;
    }

    let active = true;
    let unsubscribeMessage: (() => void) | undefined;
    let unsubscribeTyping: (() => void) | undefined;
    let unsubscribePresence: (() => void) | undefined;
    let presencePoll: ReturnType<typeof setInterval> | undefined;

    (async () => {
      try {
        setLoading(true);
        const loadPromise = Promise.all([
          chatService.listMessages(conversationId),
          chatService.getBlockState(conversationId).catch(() => ({
            blockedByMe: false,
            blockedMe: false,
          })),
          chatService.getConversation(conversationId).catch(() => null),
        ]);
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Chat load timed out')), 12_000),
        );
        const [rows, blockState, conversation] = await Promise.race([
          loadPromise,
          timeoutPromise,
        ]);
        if (!active) {
          return;
        }
        setBlockedByMe(Boolean(blockState.blockedByMe));
        if (conversation) {
          setOnline(Boolean(conversation.online));
        }
        setMessages(rows);
        // Show REST messages immediately — don't block UI on realtime.
        setLoading(false);
        scrollToEnd();

        presencePoll = setInterval(() => {
          chatService
            .getConversation(conversationId)
            .then(conv => {
              if (active && conv) {
                setOnline(Boolean(conv.online));
              }
            })
            .catch(() => undefined);
        }, 5_000);

        try {
          await chatService.connect();
          await chatService.join(conversationId);
          await chatService.markRead(conversationId);
        } catch {
          chatService.markRead(conversationId).catch(() => undefined);
        }

        unsubscribeMessage = await chatService
          .onEvent('message:new', (raw: unknown) => {
            if (!active || !raw || typeof raw !== 'object') {
              return;
            }
            const payload = raw as Record<string, unknown>;
            if (String(payload.conversationId) !== conversationId) {
              return;
            }
            const mapped = chatService.mapWireMessage(payload);
            if (!mapped.fromMe) {
              setPeerTyping(false);
            }
            upsertMessage(
              mapped,
              payload.clientId ? String(payload.clientId) : undefined,
            );
            scrollToEnd();
            chatService.markRead(conversationId).catch(() => undefined);
          })
          .catch(() => undefined);

        unsubscribeTyping = await chatService
          .onEvent('typing:update', (raw: unknown) => {
            if (!active || !raw || typeof raw !== 'object') {
              return;
            }
            const payload = raw as Record<string, unknown>;
            if (String(payload.conversationId) !== conversationId) {
              return;
            }
            const typing = Boolean(payload.isTyping);
            setPeerTyping(typing);
            if (peerTypingHoldRef.current) {
              clearTimeout(peerTypingHoldRef.current);
              peerTypingHoldRef.current = null;
            }
            if (typing) {
              peerTypingHoldRef.current = setTimeout(() => {
                setPeerTyping(false);
              }, PEER_TYPING_HOLD_MS);
            }
          })
          .catch(() => undefined);

        unsubscribePresence = await chatService
          .onEvent('presence:update', (raw: unknown) => {
            if (!active || !raw || typeof raw !== 'object') {
              return;
            }
            const payload = raw as Record<string, unknown>;
            if (String(payload.conversationId) !== conversationId) {
              return;
            }
            setOnline(
              payload.online === true || payload.status === 'online',
            );
          })
          .catch(() => undefined);
      } catch (err) {
        if (active) {
          Alert.alert(
            'Chat unavailable',
            err instanceof Error ? err.message : 'Could not load messages',
          );
        }
      } finally {
        if (active) {
          setLoading(false);
          scrollToEnd();
        }
      }
    })();

    return () => {
      active = false;
      unsubscribeMessage?.();
      unsubscribeTyping?.();
      unsubscribePresence?.();
      if (presencePoll) {
        clearInterval(presencePoll);
      }
      if (typingIdleRef.current) {
        clearTimeout(typingIdleRef.current);
      }
      if (peerTypingHoldRef.current) {
        clearTimeout(peerTypingHoldRef.current);
      }
      if (isTypingRef.current) {
        isTypingRef.current = false;
        chatService.emitTyping(conversationId, false).catch(() => undefined);
      }
      chatService.leave(conversationId).catch(() => undefined);
    };
  }, [conversationId, scrollToEnd, upsertMessage]);

  const sendMessage = async () => {
    const textValue = draft.trim();
    if (!textValue || !conversationId || sending) {
      return;
    }

    stopTyping();

    const clientId = makeClientId();
    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'pm' : 'am';
    const h12 = hours % 12 || 12;
    const optimistic: ReceiverChatMessage = {
      id: clientId,
      text: textValue,
      time: `${h12}:${minutes} ${ampm}`,
      fromMe: true,
      conversationId,
    };

    setDraft('');
    setSending(true);
    setMessages(prev => [...prev, optimistic]);
    scrollToEnd();

    try {
      const result = await chatService.sendMessage(
        conversationId,
        textValue,
        clientId,
      );
      upsertMessage(result.message, clientId);
    } catch (err) {
      setMessages(prev => prev.filter(item => item.id !== clientId));
      setDraft(textValue);
      Alert.alert(
        'Send failed',
        err instanceof Error ? err.message : 'Could not send message',
      );
    } finally {
      setSending(false);
    }
  };

  const onBlock = () => {
    setMenuOpen(false);
    if (!conversationId) {
      return;
    }
    if (blockedByMe) {
      Alert.alert('Unblock User', `Unblock ${name}?`, [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Unblock',
          onPress: async () => {
            if (moderationBusy) return;
            setModerationBusy(true);
            try {
              await chatService.unblockUser(conversationId);
              setBlockedByMe(false);
              Alert.alert('Unblocked', 'This user has been unblocked.');
            } catch (err) {
              Alert.alert(
                'Unblock failed',
                err instanceof Error ? err.message : 'Could not unblock user',
              );
            } finally {
              setModerationBusy(false);
            }
          },
        },
      ]);
      return;
    }

    Alert.alert('Block User', `Block ${name}?`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Block',
        style: 'destructive',
        onPress: async () => {
          if (moderationBusy) return;
          setModerationBusy(true);
          try {
            await chatService.blockUser(conversationId);
            setBlockedByMe(true);
            Alert.alert('Blocked', 'This user has been blocked.');
          } catch (err) {
            Alert.alert(
              'Block failed',
              err instanceof Error ? err.message : 'Could not block user',
            );
          } finally {
            setModerationBusy(false);
          }
        },
      },
    ]);
  };

  const onClear = () => {
    setMenuOpen(false);
    if (!conversationId) {
      return;
    }
    Alert.alert('Clear Chat', 'Clear all messages in this chat for you?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          if (moderationBusy) return;
          setModerationBusy(true);
          try {
            await chatService.clearChat(conversationId);
            setMessages([]);
            Alert.alert('Chat cleared');
          } catch (err) {
            Alert.alert(
              'Clear failed',
              err instanceof Error ? err.message : 'Could not clear chat',
            );
          } finally {
            setModerationBusy(false);
          }
        },
      },
    ]);
  };

  const onReport = () => {
    setMenuOpen(false);
    setReason(null);
    setIssue('');
    setReportOpen(true);
    setReasonOpen(false);
  };

  const submitReport = async () => {
    if (!conversationId || !reason || moderationBusy) {
      return;
    }
    setModerationBusy(true);
    try {
      await chatService.reportUser(conversationId, reason, issue.trim());
      setReportOpen(false);
      setReasonOpen(false);
      setIssue('');
      setReason(null);
      setSuccessVisible(true);
    } catch (err) {
      Alert.alert(
        'Report failed',
        err instanceof Error ? err.message : 'Could not submit report',
      );
    } finally {
      setModerationBusy(false);
    }
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top + 8}]}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
          <BackIcon size={22} color={text} />
        </Pressable>
        <View style={styles.avatarWrap}>
          <Image source={{uri: avatarUrl}} style={styles.avatar} />
          {online ? <View style={styles.onlineDot} /> : null}
        </View>
        <View style={styles.headerCopy}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {peerTyping ? (
            <Text style={styles.typing}>typing...</Text>
          ) : online ? (
            <Text style={styles.online}>Online</Text>
          ) : (
            <Text style={styles.offline}>Offline</Text>
          )}
        </View>
        <Pressable style={styles.callBtn}>
          <PhoneIcon size={14} color="#FFFFFF" />
          <Text style={styles.callText}>Call</Text>
        </Pressable>
        <Pressable
          style={styles.moreBtn}
          onPress={() => setMenuOpen(prev => !prev)}>
          <MoreVerticalIcon size={20} color={text} />
        </Pressable>
      </View>

      {menuOpen ? (
        <>
          <Pressable style={styles.menuBackdrop} onPress={() => setMenuOpen(false)} />
          <View style={[styles.menu, {top: insets.top + 48}]}>
            <Pressable style={styles.menuItem} onPress={onBlock}>
              <Text style={styles.menuDanger}>
                {blockedByMe ? 'Unblock User' : 'Block User'}
              </Text>
            </Pressable>
            <View style={styles.menuLine} />
            <Pressable style={styles.menuItem} onPress={onReport}>
              <Text style={styles.menuText}>Report User</Text>
            </Pressable>
            <View style={styles.menuLine} />
            <Pressable style={styles.menuItem} onPress={onClear}>
              <Text style={styles.menuText}>Clear Chat</Text>
            </Pressable>
          </View>
        </>
      ) : null}

      {successVisible ? (
        <View style={styles.successToast}>
          <View style={styles.successIcon}>
            <ShieldIcon size={22} color="#FFFFFF" />
          </View>
          <View style={styles.successCopy}>
            <Text style={styles.successTitle}>
              Thanks for keeping Callkaro safe.
            </Text>
            <Text style={styles.successSub}>
              Our moderation team is reviewing your case.
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.body}>
        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={purple} />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={item => item.id}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={scrollToEnd}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyText}>
                  {conversationId
                    ? 'No messages yet. Say hi!'
                    : 'Open a chat from your inbox.'}
                </Text>
              </View>
            }
            renderItem={({item}) => (
              <View
                style={[
                  styles.bubbleWrap,
                  item.fromMe ? styles.bubbleWrapMe : styles.bubbleWrapThem,
                ]}>
                <View
                  style={[
                    styles.bubble,
                    item.fromMe ? styles.bubbleMe : styles.bubbleThem,
                  ]}>
                  <Text style={styles.bubbleText}>{item.text}</Text>
                </View>
                <View
                  style={[
                    styles.metaRow,
                    item.fromMe ? styles.metaMe : styles.metaThem,
                  ]}>
                  <Text style={styles.timeText}>{item.time}</Text>
                  {item.fromMe ? (
                    <DoubleCheckIcon size={14} color="#9F2FF7" />
                  ) : null}
                </View>
              </View>
            )}
          />
        )}

        <View
          style={[
            styles.composer,
            {
              paddingBottom: keyboardOpen
                ? Math.max(keyboardPad, 52)
                : Math.max(insets.bottom, 10),
            },
          ]}>
          <View style={styles.inputBox}>
            <EmojiIcon size={22} color={muted} />
            <TextInput
              value={draft}
              onChangeText={onDraftChange}
              placeholder="Type a message..."
              placeholderTextColor={muted}
              style={styles.input}
              multiline
              editable={Boolean(conversationId) && !sending}
            />
          </View>
          <Pressable style={styles.sendBtn} onPress={sendMessage}>
            <SendIcon size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      <Modal
        visible={reportOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setReportOpen(false)}>
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setReportOpen(false)}
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report User</Text>
              <Pressable
                hitSlop={8}
                onPress={() => {
                  setReportOpen(false);
                  setReasonOpen(false);
                }}>
                <CloseIcon size={18} color={text} />
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>
              Why are you reporting this user? *
            </Text>
            <Pressable
              style={styles.selectBox}
              onPress={() => setReasonOpen(prev => !prev)}>
              <Text
                style={[
                  styles.selectValue,
                  reason ? {color: danger} : {color: muted},
                ]}>
                {reason ?? 'Select a reason'}
              </Text>
              <ChevronDownIcon size={18} color={muted} />
            </Pressable>

            {reasonOpen ? (
              <View style={styles.reasonList}>
                {REPORT_REASONS.map((item, index) => {
                  const selected = item === reason;
                  return (
                    <Pressable
                      key={item}
                      style={[
                        styles.reasonItem,
                        index < REPORT_REASONS.length - 1 && styles.reasonBorder,
                      ]}
                      onPress={() => {
                        setReason(item);
                        setReasonOpen(false);
                      }}>
                      <Text
                        style={[
                          styles.reasonText,
                          selected && styles.reasonSelected,
                        ]}>
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            <Text style={[styles.fieldLabel, {marginTop: 16}]}>
              Describe your Issue (Optional)
            </Text>
            <TextInput
              value={issue}
              onChangeText={setIssue}
              placeholder="Tell us more about what happened..."
              placeholderTextColor={muted}
              style={styles.issueBox}
              multiline
              textAlignVertical="top"
            />

            <Pressable
              style={[styles.submitBtn, !reason && {opacity: 0.5}]}
              disabled={!reason || moderationBusy}
              onPress={submitReport}>
              <Text style={styles.submitText}>Submit Report</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    zIndex: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
  },
  avatarWrap: {
    width: 44,
    height: 44,
    marginRight: 10,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#22C55E',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 16,
    fontWeight: '800',
    color: text,
  },
  online: {
    marginTop: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#22C55E',
  },
  offline: {
    marginTop: 1,
    fontSize: 12,
    fontWeight: '500',
    color: muted,
  },
  typing: {
    marginTop: 1,
    fontSize: 12,
    fontWeight: '600',
    color: purple,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: pink,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 4,
  },
  callText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  moreBtn: {
    width: 36,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 25,
  },
  menu: {
    position: 'absolute',
    top: 56,
    right: 12,
    width: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 4,
    shadowColor: '#111827',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 8},
    elevation: 8,
    zIndex: 30,
  },
  menuItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  menuLine: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E7EB',
  },
  menuDanger: {
    color: danger,
    fontSize: 14,
    fontWeight: '700',
  },
  menuText: {
    color: text,
    fontSize: 14,
    fontWeight: '600',
  },
  successToast: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#111827',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
    zIndex: 15,
  },
  successIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successCopy: {
    flex: 1,
  },
  successTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: text,
  },
  successSub: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: '500',
    color: muted,
    lineHeight: 16,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 18,
    flexGrow: 1,
  },
  emptyWrap: {
    paddingTop: 48,
    alignItems: 'center',
  },
  emptyText: {
    color: muted,
    fontSize: 14,
    fontWeight: '500',
  },
  bubbleWrap: {
    marginBottom: 14,
    maxWidth: '82%',
  },
  bubbleWrapMe: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  bubbleWrapThem: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleMe: {
    backgroundColor: sentBg,
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: recvBg,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
    color: text,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  metaMe: {
    alignSelf: 'flex-end',
  },
  metaThem: {
    alignSelf: 'flex-start',
  },
  timeText: {
    fontSize: 11,
    color: muted,
    fontWeight: '500',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
  },
  inputBox: {
    flex: 1,
    minHeight: 48,
    maxHeight: 110,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: text,
    paddingVertical: 4,
    maxHeight: 90,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(17,24,39,0.45)',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    zIndex: 2,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: text,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  selectBox: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  reasonList: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    overflow: 'hidden',
  },
  reasonItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  reasonBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  reasonText: {
    fontSize: 14,
    fontWeight: '600',
    color: text,
  },
  reasonSelected: {
    color: danger,
    fontWeight: '800',
  },
  issueBox: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    minHeight: 96,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: text,
  },
  submitBtn: {
    marginTop: 18,
    backgroundColor: purple,
    borderRadius: 14,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});

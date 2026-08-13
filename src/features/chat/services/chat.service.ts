import {apiClient} from '@services/api/client';
import {
  getChatSocket,
  joinConversation,
  leaveConversation,
  onChatEvent,
  socketEmitTyping,
  socketMarkRead,
  socketSendMessage,
  startPresenceHeartbeat,
} from '@services/realtime/chatSocket';
import {ChatPreview} from '../constants/chatData';

export type ReceiverChatMessage = {
  id: string;
  text: string;
  time: string;
  fromMe: boolean;
  conversationId?: string;
};

type Envelope<T> = T & {data?: T};

function unwrap<T extends Record<string, unknown>>(payload: Envelope<T>): T {
  return (payload.data ?? payload) as T;
}

function mapConversation(row: Record<string, unknown>): ChatPreview {
  const onlineFlag = row.online;
  const online =
    onlineFlag === true ||
    onlineFlag === 1 ||
    onlineFlag === 'true' ||
    onlineFlag === '1' ||
    onlineFlag === 'online' ||
    row.status === 'online';
  return {
    id: String(row.id),
    name: String(row.name || 'Caller'),
    avatarUrl:
      String(row.avatarUrl || '') ||
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    preview: String(row.lastMessage || ''),
    time: String(row.time || ''),
    unread: Number(row.unreadCount ?? row.unread ?? 0),
    online: Boolean(online),
  };
}

function mapMessage(row: Record<string, unknown>): ReceiverChatMessage {
  const senderRole = String(row.senderRole || '');
  const fromMe =
    typeof row.fromMe === 'boolean'
      ? row.fromMe
      : typeof row.sentByMe === 'boolean'
        ? row.sentByMe
        : senderRole === 'receiver';

  return {
    id: String(row.id),
    text: String(row.text || ''),
    time: String(row.time || ''),
    fromMe,
    conversationId: row.conversationId
      ? String(row.conversationId)
      : undefined,
  };
}

export const chatService = {
  async listConversations(): Promise<ChatPreview[]> {
    const {data} = await apiClient.get<Envelope<{conversations: unknown[]}>>(
      '/chat/conversations',
    );
    const payload = unwrap(data);
    const rows = (payload.conversations as Record<string, unknown>[]) || [];
    return rows.map(mapConversation);
  },

  async getConversation(conversationId: string): Promise<ChatPreview> {
    const {data} = await apiClient.get<
      Envelope<{conversation: Record<string, unknown>}>
    >(`/chat/conversations/${conversationId}`);
    const payload = unwrap(data);
    return mapConversation(
      (payload.conversation ||
        (payload as Record<string, unknown>)) as Record<string, unknown>,
    );
  },

  async listMessages(conversationId: string): Promise<ReceiverChatMessage[]> {
    const {data} = await apiClient.get<Envelope<{messages: unknown[]}>>(
      `/chat/conversations/${conversationId}/messages`,
    );
    const payload = unwrap(data);
    const rows = (payload.messages as Record<string, unknown>[]) || [];
    return rows.map(mapMessage);
  },

  async markRead(conversationId: string) {
    try {
      await socketMarkRead(conversationId);
    } catch {
      await apiClient.post(`/chat/conversations/${conversationId}/read`, {});
    }
  },

  async sendMessage(conversationId: string, text: string, clientId: string) {
    try {
      await getChatSocket();
      const ack = await socketSendMessage({conversationId, text, clientId});
      return {
        message: mapMessage(ack.message as Record<string, unknown>),
        clientId: ack.clientId || clientId,
      };
    } catch {
      const {data} = await apiClient.post<
        Envelope<{message: Record<string, unknown>}>
      >(`/chat/conversations/${conversationId}/messages`, {text});
      const payload = unwrap(data);
      return {
        message: mapMessage(
          payload.message || (payload as Record<string, unknown>),
        ),
        clientId,
      };
    }
  },

  async getBlockState(conversationId: string) {
    const {data} = await apiClient.get<
      Envelope<{blockedByMe?: boolean; blockedMe?: boolean}>
    >(`/chat/conversations/${conversationId}/block`);
    const payload = unwrap(data);
    return {
      blockedByMe: Boolean(payload.blockedByMe),
      blockedMe: Boolean(payload.blockedMe),
    };
  },

  async blockUser(conversationId: string) {
    const {data} = await apiClient.post<Envelope<{blockedByMe?: boolean}>>(
      `/chat/conversations/${conversationId}/block`,
      {},
    );
    const payload = unwrap(data);
    return {blockedByMe: Boolean(payload.blockedByMe)};
  },

  async unblockUser(conversationId: string) {
    const {data} = await apiClient.delete<Envelope<{blockedByMe?: boolean}>>(
      `/chat/conversations/${conversationId}/block`,
    );
    const payload = unwrap(data);
    return {blockedByMe: Boolean(payload.blockedByMe)};
  },

  async openWithCaller(callerId: string): Promise<ChatPreview> {
    const {data} = await apiClient.post<
      Envelope<{conversation: Record<string, unknown>}>
    >('/chat/conversations', {callerId});
    const payload = unwrap(data);
    return mapConversation(
      (payload.conversation ||
        (payload as Record<string, unknown>)) as Record<string, unknown>,
    );
  },

  async reportUser(
    conversationId: string,
    reason: string,
    details?: string,
  ) {
    await apiClient.post(`/chat/conversations/${conversationId}/report`, {
      reason,
      details,
    });
  },

  async clearChat(conversationId: string) {
    await apiClient.post(`/chat/conversations/${conversationId}/clear`, {});
  },

  connect: () => getChatSocket(),
  startPresence: () => startPresenceHeartbeat(),
  join: (conversationId: string) => joinConversation(conversationId),
  leave: (conversationId: string) => leaveConversation(conversationId),
  emitTyping: (conversationId: string, isTyping: boolean) =>
    socketEmitTyping(conversationId, isTyping),
  onEvent: onChatEvent,
  mapWireMessage: mapMessage,
  mapWireConversation: mapConversation,
};

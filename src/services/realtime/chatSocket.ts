import {io, Socket} from 'socket.io-client';
import {STORAGE_KEYS, storageService} from '@services/storage';
import {resolveSocketUrl} from './socketUrl';

type Ack<T> = ({ok: true} & T) | {ok: false; error?: string};

const CONNECT_TIMEOUT_MS = 12_000;
const ACK_TIMEOUT_MS = 12_000;

let socket: Socket | null = null;
let connecting: Promise<Socket> | null = null;

function waitUntilConnected(s: Socket): Promise<Socket> {
  if (s.connected) {
    return Promise.resolve(s);
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Chat realtime connect timed out'));
    }, CONNECT_TIMEOUT_MS);

    const onConnect = () => {
      cleanup();
      resolve(s);
    };
    const onError = (err: Error) => {
      cleanup();
      reject(err instanceof Error ? err : new Error('Chat socket failed'));
    };
    const cleanup = () => {
      clearTimeout(timer);
      s.off('connect', onConnect);
      s.off('connect_error', onError);
    };

    s.once('connect', onConnect);
    s.once('connect_error', onError);
    if (!s.active) {
      s.connect();
    }
  });
}

export async function getChatSocket(): Promise<Socket> {
  if (socket?.connected) {
    return socket;
  }
  if (connecting) {
    return connecting;
  }

  connecting = (async () => {
    const token = await storageService.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (!token) {
      throw new Error('Not authenticated');
    }

    if (socket) {
      socket.auth = {token};
      if (!socket.connected) {
        socket.connect();
      }
      return waitUntilConnected(socket);
    }

    socket = io(resolveSocketUrl(), {
      autoConnect: true,
      transports: ['polling', 'websocket'],
      auth: {token},
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 4000,
      timeout: CONNECT_TIMEOUT_MS,
    });

    return waitUntilConnected(socket);
  })();

  try {
    return await connecting;
  } finally {
    connecting = null;
  }
}

export function disconnectChatSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  connecting = null;
}

function withAckTimeout<T>(
  run: (done: (err: Error | null, value?: T) => void) => void,
  label: string,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`${label} timed out`)),
      ACK_TIMEOUT_MS,
    );
    run((err, value) => {
      clearTimeout(timer);
      if (err) {
        reject(err);
      } else {
        resolve(value as T);
      }
    });
  });
}

export async function joinConversation(conversationId: string) {
  const s = await getChatSocket();
  return withAckTimeout<void>(done => {
    s.emit(
      'join:conversation',
      {conversationId},
      (ack: Ack<Record<string, never>>) => {
        if (ack?.ok) {
          done(null);
        } else {
          done(new Error(ack?.error || 'Failed to join chat'));
        }
      },
    );
  }, 'Join chat');
}

export async function leaveConversation(conversationId: string) {
  if (!socket?.connected) {
    return;
  }
  socket.emit('leave:conversation', {conversationId});
}

export async function socketSendMessage(input: {
  conversationId: string;
  text: string;
  clientId: string;
}) {
  const s = await getChatSocket();
  return withAckTimeout<{
    message: Record<string, unknown>;
    conversation?: Record<string, unknown>;
    clientId: string;
  }>(done => {
    s.emit(
      'message:send',
      input,
      (
        ack: Ack<{
          message: Record<string, unknown>;
          conversation?: Record<string, unknown>;
          clientId: string;
        }>,
      ) => {
        if (ack?.ok) {
          done(null, ack);
        } else {
          done(new Error(ack?.error || 'Failed to send'));
        }
      },
    );
  }, 'Send');
}

export async function socketMarkRead(conversationId: string) {
  const s = await getChatSocket();
  return withAckTimeout<void>(done => {
    s.emit(
      'conversation:read',
      {conversationId},
      (ack: Ack<Record<string, never>>) => {
        if (ack?.ok) {
          done(null);
        } else {
          done(new Error(ack?.error || 'Failed to mark read'));
        }
      },
    );
  }, 'Mark read');
}

export async function socketEmitTyping(
  conversationId: string,
  isTyping: boolean,
) {
  try {
    const s = await getChatSocket();
    s.emit('join:conversation', {conversationId});
    s.emit('typing:update', {conversationId, isTyping});
  } catch {
    // Typing is best-effort
  }
}

export async function onChatEvent(
  event: string,
  handler: (...args: unknown[]) => void,
) {
  const s = await getChatSocket();
  s.on(event, handler);
  return () => {
    s.off(event, handler);
  };
}

let presenceTimer: ReturnType<typeof setInterval> | null = null;

/** Keep server presence fresh while the app is open (chat Online indicators). */
export async function startPresenceHeartbeat() {
  const s = await getChatSocket();
  const ping = () => {
    if (s.connected) {
      s.emit('presence:ping');
    }
  };
  ping();
  if (presenceTimer) {
    clearInterval(presenceTimer);
  }
  presenceTimer = setInterval(ping, 10_000);
  s.off('connect', ping);
  s.on('connect', ping);
}

export function stopPresenceHeartbeat() {
  if (presenceTimer) {
    clearInterval(presenceTimer);
    presenceTimer = null;
  }
}

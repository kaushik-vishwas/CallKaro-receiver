import {Platform} from 'react-native';
import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'ongoing-calls';
const NOTIFICATION_ID = 'ongoing-call';

export type OngoingCallPayload = {
  type: 'ongoing_call';
  callId: string;
};

let activeCallId: string | null = null;
let channelReady = false;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export function getActiveOngoingCallId(): string | null {
  return activeCallId;
}

export async function ensureOngoingCallPermissions(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.status !== 'granted') {
    const asked = await Notifications.requestPermissionsAsync();
    if (asked.status !== 'granted') {
      return false;
    }
  }
  return true;
}

async function ensureChannel(): Promise<void> {
  if (channelReady || Platform.OS !== 'android') {
    return;
  }
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Ongoing calls',
    description: 'Shown while a Callkaro video call is in progress',
    importance: Notifications.AndroidImportance.MAX,
    bypassDnd: true,
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    vibrationPattern: [0],
    enableVibrate: false,
    sound: undefined,
  });
  channelReady = true;
}

export async function showOngoingCallNotification(opts: {
  callId: string;
  peerName: string;
}): Promise<void> {
  const allowed = await ensureOngoingCallPermissions();
  if (!allowed) {
    return;
  }
  await ensureChannel();
  activeCallId = opts.callId;
  const peer = (opts.peerName || 'User').trim() || 'User';

  await Notifications.scheduleNotificationAsync({
    identifier: NOTIFICATION_ID,
    content: {
      title: 'Call in progress',
      body: `On a call with ${peer}. Tap to return.`,
      data: {
        type: 'ongoing_call',
        callId: opts.callId,
      } satisfies OngoingCallPayload,
      sticky: true,
      autoDismiss: false,
      priority: Notifications.AndroidNotificationPriority.MAX,
      sound: false,
      ...(Platform.OS === 'android'
        ? {
            channelId: CHANNEL_ID,
            color: '#7C3AED',
          }
        : {}),
    },
    trigger: null,
  });
}

export async function clearOngoingCallNotification(): Promise<void> {
  activeCallId = null;
  try {
    await Notifications.dismissNotificationAsync(NOTIFICATION_ID);
  } catch {
    /* ignore */
  }
}

export function isOngoingCallNotificationData(
  data: unknown,
): data is OngoingCallPayload {
  if (!data || typeof data !== 'object') {
    return false;
  }
  const row = data as Record<string, unknown>;
  return row.type === 'ongoing_call' && typeof row.callId === 'string';
}

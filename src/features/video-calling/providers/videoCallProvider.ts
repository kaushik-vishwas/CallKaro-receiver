import {CallSession, VideoCallProvider} from '../types/videoCalling.types';

type StreamPayload = {
  apiKey?: string;
  token?: string;
  userId?: string;
  userName?: string;
  userImage?: string;
  callType?: string;
  callId?: string;
};

type StreamCallLike = {
  leave?: () => Promise<void>;
  camera?: {
    enable?: () => Promise<void>;
    disable?: () => Promise<void>;
    flip?: () => Promise<void>;
  };
  microphone?: {
    enable?: () => Promise<void>;
    disable?: () => Promise<void>;
  };
};

function readPayload(session: CallSession): StreamPayload {
  return (session.providerPayload || {}) as StreamPayload;
}

class MockVideoCallProvider implements VideoCallProvider {
  private activeId: string | null = null;

  async join(session: CallSession): Promise<void> {
    this.activeId = session.id;
  }
  async leave(): Promise<void> {
    this.activeId = null;
  }
  isMock(): boolean {
    return true;
  }
  getActiveCallId(): string | null {
    return this.activeId;
  }
  getStreamSession() {
    return null;
  }
  async setMicrophoneEnabled(_enabled: boolean): Promise<void> {}
  async setCameraEnabled(_enabled: boolean): Promise<void> {}
  async flipCamera(): Promise<void> {}
}

class GetStreamVideoCallProvider implements VideoCallProvider {
  private activeId: string | null = null;
  private client: {disconnectUser?: () => Promise<void>} | null = null;
  private call: StreamCallLike | null = null;
  private sdkMissing = false;

  isMock(): boolean {
    return this.sdkMissing;
  }

  getActiveCallId(): string | null {
    return this.activeId;
  }

  getStreamSession() {
    if (this.sdkMissing || !this.client || !this.call) {
      return null;
    }
    return {client: this.client, call: this.call};
  }

  async join(session: CallSession): Promise<void> {
    const payload = readPayload(session);
    const callId = payload.callId || session.id;

    if (
      this.activeId === session.id &&
      this.call &&
      !this.sdkMissing &&
      this.client
    ) {
      return;
    }

    if (!payload.apiKey || !payload.token || !payload.userId) {
      this.sdkMissing = true;
      this.activeId = session.id;
      console.warn(
        '[video] GetStream payload incomplete — live API may be missing STREAM_API_KEY/SECRET',
      );
      return;
    }

    let StreamVideoClient: any;
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const mod = require('@stream-io/video-react-native-sdk');
      StreamVideoClient = mod.StreamVideoClient;
    } catch {
      this.sdkMissing = true;
      this.activeId = session.id;
      console.warn(
        '[video] Stream SDK missing — mock media. Use a production/dev-client build for real A/V.',
      );
      return;
    }

    if (this.call && this.activeId && this.activeId !== session.id) {
      await this.leave();
    }

    this.sdkMissing = false;
    const callType = payload.callType || 'default';

    const client = StreamVideoClient.getOrCreateInstance({
      apiKey: payload.apiKey,
      user: {
        id: payload.userId,
        name: payload.userName || payload.userId,
        image: payload.userImage,
      },
      token: payload.token,
    });

    const call = client.call(callType, callId) as StreamCallLike;
    await (call as {join: (opts: {create: boolean}) => Promise<void>}).join({
      create: true,
    });

    try {
      await call.camera?.enable?.();
    } catch {
      /* permission */
    }
    // Keep mic off until the receiver accepts — avoids audio before pick-up.
    try {
      await call.microphone?.disable?.();
    } catch {
      /* permission */
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const {callManager} = require('@stream-io/video-react-native-sdk');
      callManager?.speaker?.setMute?.(true);
    } catch {
      /* optional */
    }

    this.client = client;
    this.call = call;
    this.activeId = session.id;
  }

  async leave(): Promise<void> {
    try {
      await this.call?.leave?.();
    } catch {
      /* ignore */
    }
    try {
      await this.client?.disconnectUser?.();
    } catch {
      /* ignore */
    }
    this.call = null;
    this.client = null;
    this.activeId = null;
  }

  async setMicrophoneEnabled(enabled: boolean): Promise<void> {
    try {
      if (enabled) {
        await this.call?.microphone?.enable?.();
      } else {
        await this.call?.microphone?.disable?.();
      }
    } catch (error) {
      console.warn('[video] microphone toggle failed', error);
    }
  }

  async setCameraEnabled(enabled: boolean): Promise<void> {
    try {
      if (enabled) {
        await this.call?.camera?.enable?.();
      } else {
        await this.call?.camera?.disable?.();
      }
    } catch (error) {
      console.warn('[video] camera toggle failed', error);
    }
  }

  async flipCamera(): Promise<void> {
    try {
      await this.call?.camera?.flip?.();
    } catch (error) {
      console.warn('[video] camera flip failed', error);
    }
  }
}

let provider: VideoCallProvider = new MockVideoCallProvider();

export function setVideoCallProvider(next: VideoCallProvider) {
  provider = next;
}

export function getVideoCallProvider(): VideoCallProvider {
  return provider;
}

export function selectVideoCallProvider(session: CallSession): VideoCallProvider {
  const mode = String(
    process.env.EXPO_PUBLIC_VIDEO_PROVIDER || 'auto',
  ).toLowerCase();
  const wantsStream =
    mode === 'getstream'
      ? true
      : mode === 'mock'
        ? false
        : session.provider === 'getstream';

  if (!wantsStream) {
    return new MockVideoCallProvider();
  }
  return new GetStreamVideoCallProvider();
}

export async function joinWithAutoProvider(session: CallSession): Promise<{
  isMock: boolean;
}> {
  const existing = getVideoCallProvider();
  const existingId =
    typeof (existing as {getActiveCallId?: () => string | null}).getActiveCallId ===
    'function'
      ? (existing as {getActiveCallId: () => string | null}).getActiveCallId()
      : null;

  if (
    existingId === session.id &&
    !existing.isMock() &&
    existing.getStreamSession?.()
  ) {
    // Re-join path (incoming → accepted): ensure camera is publishing.
    await existing.setCameraEnabled?.(true);
    return {isMock: false};
  }

  const next = selectVideoCallProvider(session);
  setVideoCallProvider(next);
  await next.join(session);
  return {isMock: next.isMock()};
}

export type CallStatus =
  | 'ringing'
  | 'accepted'
  | 'connected'
  | 'ended'
  | 'rejected'
  | 'missed'
  | 'busy'
  | 'failed';

export type CallProvider = 'mock' | 'getstream';

export type CallGift = {
  id: string;
  giftId: string;
  name: string;
  emoji: string;
  category: string;
  coins: number;
  sentAt?: string;
};

export type CallParticipant = {
  name: string;
  avatarUrl?: string;
  age?: number | null;
  city?: string;
  isVip?: boolean;
};

export type CallSession = {
  id: string;
  callerId: string;
  receiverId: string;
  status: CallStatus;
  provider: CallProvider;
  providerPayload: Record<string, unknown>;
  coinRatePerMinute: number;
  baseCoinRatePerMinute?: number;
  isVipRate?: boolean;
  startedAt?: string;
  connectedAt?: string | null;
  endedAt?: string | null;
  durationSeconds: number;
  billedMinutes: number;
  coinsCharged: number;
  giftsCoinsCharged?: number;
  gifts?: CallGift[];
  receiverCoinsCredited?: number;
  receiverEarningsInr?: number;
  welcomeMinutesUsed: number;
  endReason?: string | null;
  caller: CallParticipant;
  receiver: CallParticipant;
};

export type VideoCallProvider = {
  join(session: CallSession): Promise<void>;
  leave(): Promise<void>;
  isMock(): boolean;
  getStreamSession?(): {client: unknown; call: unknown} | null;
  setMicrophoneEnabled?(enabled: boolean): Promise<void>;
  setCameraEnabled?(enabled: boolean): Promise<void>;
  flipCamera?(): Promise<void>;
};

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
  /** For the receiver: the coins they earned from this gift (their share). */
  coins: number;
  /** For the receiver: the rupees added to their wallet from this gift. */
  receiverInr?: number;
  quantity?: number;
  mediaUrl?: string | null;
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
  /** Coins the receiver keeps per minute, after the platform split. */
  receiverCoinsPerMinute?: number;
  baseCoinRatePerMinute?: number;
  isVipRate?: boolean;
  startedAt?: string;
  connectedAt?: string | null;
  endedAt?: string | null;
  durationSeconds: number;
  billedMinutes: number;
  coinsCharged: number;
  giftsCoinsCharged?: number;
  /** Coins the receiver earned from gifts on this call (their share). */
  receiverGiftCoinsCredited?: number;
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

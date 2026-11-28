export type CallFilter = 'all' | 'video' | 'missed';

export type CallHistoryItem = {
  id: string;
  name: string;
  avatarUrl: string;
  isVip: boolean;
  coins: number;
  durationMins: number;
  /** Exact length, e.g. "4 min 5 sec". */
  durationLabel: string;
  dayLabel: string;
  timeLabel: string;
  type: 'video' | 'missed';
};

/** Prefer live API data via CallsScreen + mapCallHistory. */
export const CALL_HISTORY: CallHistoryItem[] = [];

export type MissedFilter = 'all' | 'vip' | 'recent';

export type WaitingCaller = {
  id: string;
  rank: number;
  name: string;
  avatarUrl: string;
  isVip: boolean;
  waitedLabel: string;
  level: number;
  autoCallingSec?: number;
};

export const WAITING_CALLERS: WaitingCaller[] = [
  {
    id: 'w1',
    rank: 1,
    name: 'Rahul Sharma',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
    isVip: true,
    waitedLabel: 'Waited 12 Mins ago',
    level: 1,
    autoCallingSec: 4,
  },
  {
    id: 'w2',
    rank: 2,
    name: 'Rahul Sharma',
    avatarUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    isVip: true,
    waitedLabel: 'Waited 12 Mins ago',
    level: 1,
  },
  {
    id: 'w3',
    rank: 3,
    name: 'Rahul Sharma',
    avatarUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    isVip: true,
    waitedLabel: 'Waited 12 Mins ago',
    level: 1,
  },
];

export const callsColors = {
  bg: '#FFFFFF',
  text: '#111827',
  muted: '#9CA3AF',
  searchBg: '#F3F4F6',
  purple: '#9F2FF7',
  pink: '#FF2D78',
  vipBg: '#F5C542',
  vipText: '#7A5A00',
  border: '#E5E7EB',
  cardShadow: '#111827',
};

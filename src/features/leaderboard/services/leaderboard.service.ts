import {apiClient} from '@services/api/client';

export type LeaderboardEntry = {
  id: string;
  name: string;
  fullName?: string;
  avatarUrl?: string;
  level?: number;
  rank: number;
  points: number;
  isYou?: boolean;
};

export type LeaderboardPayload = {
  movedUp: boolean;
  previousRank: number | null;
  currentRank: number | null;
  totalReceivers: number;
  podium: LeaderboardEntry[];
  entries: LeaderboardEntry[];
  me: LeaderboardEntry | null;
};

export type RankTip = {
  id: string;
  title: string;
  description: string;
};

export type VipProgress = {
  percent: number;
  completed: number;
  total: number;
  left: number;
  headline: string;
  subtext: string;
  steps: Array<{
    id: string;
    label: string;
    hours: number;
    done: boolean;
  }>;
};

type BoardEnvelope = LeaderboardPayload & {
  data?: LeaderboardPayload;
};

type TipsEnvelope = {
  tips?: RankTip[];
  currentRank?: number | null;
  level?: number;
  vipProgress?: VipProgress;
  data?: {
    tips?: RankTip[];
    currentRank?: number | null;
    level?: number;
    vipProgress?: VipProgress;
  };
};

export const RANK_TIPS_FALLBACK: RankTip[] = [
  {
    id: 'online',
    title: 'Stay Online More Often',
    description: 'Being online increases visibility and call opportunities.',
  },
  {
    id: 'answer',
    title: 'Answer Incoming Calls Quickly',
    description: 'Higher answer rates improve ranking.',
  },
  {
    id: 'missed',
    title: 'Avoid Missing Calls',
    description: 'Frequent missed calls lower your performance score.',
  },
  {
    id: 'peak',
    title: 'Stay Online During Peak Hours',
    description: 'Be available when caller demand is highest.',
  },
  {
    id: 'complete',
    title: 'Complete More Calls',
    description: 'Higher completed call count improves rank.',
  },
  {
    id: 'talktime',
    title: 'Increase Total Talk Time',
    description: 'Longer quality conversations contribute positively.',
  },
];

export const leaderboardService = {
  async getLeaderboard(limit = 20): Promise<LeaderboardPayload> {
    const {data} = await apiClient.get<BoardEnvelope>(
      `/receiver/leaderboard?limit=${limit}`,
    );
    const payload = (data.data ?? data) as LeaderboardPayload;
    return {
      movedUp: Boolean(payload.movedUp),
      previousRank: payload.previousRank ?? null,
      currentRank: payload.currentRank ?? null,
      totalReceivers: payload.totalReceivers ?? 0,
      podium: payload.podium ?? [],
      entries: payload.entries ?? [],
      me: payload.me ?? null,
    };
  },

  async getRankTips() {
    const {data} = await apiClient.get<TipsEnvelope>('/receiver/rank-tips');
    return {
      tips: data.tips ?? data.data?.tips ?? RANK_TIPS_FALLBACK,
      currentRank: data.currentRank ?? data.data?.currentRank ?? null,
      level: data.level ?? data.data?.level ?? 1,
      vipProgress: data.vipProgress ?? data.data?.vipProgress ?? null,
    };
  },
};

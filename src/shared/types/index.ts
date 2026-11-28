export type ID = string;

export type ProfileBadge = {
  id: string;
  label: string;
  tone: 'expert' | 'top' | 'followers' | string;
};

export type ReceiverUser = {
  id: ID;
  name: string;
  email: string;
  age?: number;
  gender?: string;
  level?: number;
  status?: string;
  avatarUrl?: string;
  mustChangePassword?: boolean;
  bio?: string;
  languages?: string[];
  photos?: string[];
  walletBalance?: number;
  pendingEarnings?: number;
  totalEarned?: number;
  /** Rupees earned since midnight IST (for "Coins earned today"). */
  earningsTodayInr?: number;
  earnings?: number;
  totalHours?: number;
  hoursDone?: number;
  hoursTarget?: number;
  levelProgressPct?: number;
  totalCalls?: number;
  profileViews?: number;
  followers?: number;
  isOnline?: boolean;
  badges?: ProfileBadge[];
  vipProgress?: {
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
};

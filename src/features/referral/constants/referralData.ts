export const REFERRAL_CODE = '#RefAyushCallkaro';
export const REFERRAL_REWARD_COINS = 1600;

export type ReferralActivity = {
  id: string;
  name: string;
  avatarUrl: string;
  joinedLabel: string;
  coins: number;
};

export const REFERRAL_ACTIVITY: ReferralActivity[] = [
  {
    id: '1',
    name: 'Shreya',
    avatarUrl:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    joinedLabel: 'Joined 15 July 2026',
    coins: 1600,
  },
  {
    id: '2',
    name: 'Yash',
    avatarUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    joinedLabel: 'Joined 15 July 2026',
    coins: 1600,
  },
];

/** Toggle empty vs populated Refer History for static UI. */
export const HAS_REFERRALS = true;

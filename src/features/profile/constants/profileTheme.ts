export const profileColors = {
  background: '#F7F7F8',
  surface: '#FFFFFF',
  surfaceRaised: '#FFFFFF',
  white: '#FFFFFF',
  text: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  inputBg: '#F3F4F6',
  primary: '#9F2FF7',
  primaryDark: '#9F2FF7',
  buttonGradient: ['#9F2FF7', '#9F2FF7'] as const,
  gradient: ['#9F2FF7', '#9F2FF7'] as const,
  walletGradient: ['#C85CFA', '#B03FF9', '#9F2FF7'] as const,
  gold: '#D4A017',
  goldSoft: '#FFF6D6',
  goldBorder: '#E8C547',
  expertBg: '#FFF7E0',
  expertText: '#B45309',
  topBg: '#E8F8EF',
  topText: '#15803D',
  followersBg: '#FCE7F3',
  followersText: '#BE185D',
  onlineCard: '#1F2937',
  progressOrange: '#F59E0B',
  progressTrack: '#E5E7EB',
  danger: '#EF4444',
  lock: '#9CA3AF',
  langChipBg: '#FFFFFF',
} as const;

export const EDIT_LANGUAGE_OPTIONS = [
  'Hindi',
  'English',
  'Tamil',
  'Kannada',
  'Punjabi',
  'Telugu',
] as const;

export const ABOUT_MAX_CHARS = 250;

export function formatInr(amount: number): string {
  return `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;
}

export {formatCoins, inrToCoins} from '@shared/utils/money';

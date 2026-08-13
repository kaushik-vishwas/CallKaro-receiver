import {receiverColors} from '@shared/theme';

export const walletColors = {
  ...receiverColors,
  balanceGradient: ['#8B5CF6', '#6366F1', '#4F46E5'] as const,
  pinkBar: '#FF4D8D',
  purpleBar: '#7C3AED',
  yellowBar: '#F5C518',
  income: '#16A34A',
  incomeSoft: '#DCFCE7',
  withdraw: '#FF2D78',
  withdrawSoft: '#FFE4EE',
  fee: '#DC2626',
  receive: '#16A34A',
  secureGold: '#D4A017',
  secureBg: '#FFF6D6',
  warning: '#DC2626',
  processingBg: '#F5F3FF',
} as const;

export type WalletTransaction = {
  id: string;
  type: 'income' | 'withdrawal';
  title: string;
  when: string;
  amountInr: number;
  status: string;
};

export type BankAccount = {
  bankName: string;
  accountType: string;
  accountMasked: string;
  ifsc: string;
  branch: string;
  holderName: string;
  verified: boolean;
};

export const EMPTY_BANK: BankAccount = {
  bankName: '',
  accountType: 'Savings',
  accountMasked: '',
  ifsc: '',
  branch: '',
  holderName: '',
  verified: false,
};

export const WITHDRAW_QUICK_AMOUNTS = [2000, 5000, 10000] as const;
export const PLATFORM_FEE_RATE = 0.03;

export function formatInr(amount: number, decimals = 2): string {
  return `₹ ${amount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function calcWithdrawFee(amount: number, feeRate = PLATFORM_FEE_RATE): number {
  return Math.round(amount * feeRate);
}

export function calcNetReceive(amount: number, feeRate = PLATFORM_FEE_RATE): number {
  return Math.max(0, amount - calcWithdrawFee(amount, feeRate));
}

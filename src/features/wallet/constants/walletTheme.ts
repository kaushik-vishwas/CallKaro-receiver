import {receiverColors} from '@shared/theme';

export const walletColors = {
  ...receiverColors,
  balanceGradient: ['#C46BFA', '#9F2FF7', '#7A1FD0'] as const,
  pinkBar: '#FF4D8D',
  purpleBar: '#9F2FF7',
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
  processingBg: '#F8EEFF',
} as const;

export type WalletTransaction = {
  id: string;
  type: 'income' | 'withdrawal';
  title: string;
  when: string;
  amountInr: number;
  amountCoins?: number;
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

export function formatInr(amount: number, decimals = 2): string {
  return `₹ ${amount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

/** Fee rate comes from the backend (admin Monetary Config), never a fixed value. */
export function calcWithdrawFee(amount: number, feeRate: number): number {
  return Math.round(amount * feeRate);
}

export function calcNetReceive(amount: number, feeRate: number): number {
  return Math.max(0, amount - calcWithdrawFee(amount, feeRate));
}

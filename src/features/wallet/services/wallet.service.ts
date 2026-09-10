import {apiClient} from '@services/api/client';
import {
  BankAccount,
  WalletTransaction,
  calcWithdrawFee,
  calcNetReceive,
} from '../constants/walletTheme';

export type WalletBreakdownItem = {
  id: string;
  label: string;
  amountInr: number;
  amountCoins?: number;
  color: string;
  ratio: number;
};

export type WalletSummary = {
  balanceInr: number;
  balanceCoins?: number;
  pendingEarnings: number;
  pendingCoins?: number;
  minBalanceInr: number;
  minWithdrawInr: number;
  maxWithdrawable: number;
  feeRate: number;
  nextWithdrawDays: number;
  bank: BankAccount & {
    accountNumber?: string;
    upiId?: string;
  };
  breakdown: WalletBreakdownItem[];
  transactions: WalletTransaction[];
  quickAmounts: number[];
};

export type WithdrawalBank = {
  holderName?: string;
  bankName?: string;
  accountType?: string;
  accountMasked?: string;
  ifsc?: string;
  branch?: string;
};

export type Withdrawal = {
  id: string;
  amountInr: number;
  feeInr: number;
  feeRate: number;
  netInr: number;
  status: string;
  bank: WithdrawalBank;
  utr: string;
  paidAt: string | null;
  paidAtLabel: string;
  failureReason: string;
  walletBalanceAfter: number | null;
  createdAt?: string;
};

type WalletEnvelope = {
  wallet?: WalletSummary;
  data?: {wallet?: WalletSummary};
  message?: string;
};

type BankEnvelope = {
  bank?: WalletSummary['bank'];
  data?: {bank?: WalletSummary['bank']};
  message?: string;
};

type WithdrawalEnvelope = {
  withdrawal?: Withdrawal;
  walletBalance?: number;
  otpHint?: string;
  data?: {
    withdrawal?: Withdrawal;
    walletBalance?: number;
    otpHint?: string;
  };
  message?: string;
};

function pickWallet(dto: WalletEnvelope): WalletSummary | null {
  return dto.wallet ?? dto.data?.wallet ?? null;
}

function pickBank(dto: BankEnvelope): WalletSummary['bank'] | null {
  return dto.bank ?? dto.data?.bank ?? null;
}

function pickWithdrawal(dto: WithdrawalEnvelope): Withdrawal | null {
  return dto.withdrawal ?? dto.data?.withdrawal ?? null;
}

export const walletService = {
  async getWallet(): Promise<WalletSummary> {
    const {data} = await apiClient.get<WalletEnvelope>('/receiver/wallet');
    const wallet = pickWallet(data);
    if (!wallet) {
      throw new Error(data.message || 'Failed to load wallet');
    }
    return wallet;
  },

  async getBank(): Promise<WalletSummary['bank']> {
    const {data} = await apiClient.get<BankEnvelope>('/receiver/bank');
    const bank = pickBank(data);
    if (!bank) {
      throw new Error(data.message || 'Failed to load bank details');
    }
    return bank;
  },

  async updateBank(input: {
    holderName: string;
    accountNumber: string;
    ifsc: string;
    bankName?: string;
    branch?: string;
    accountType?: string;
    upiId?: string;
  }): Promise<WalletSummary['bank']> {
    const {data} = await apiClient.patch<BankEnvelope>(
      '/receiver/bank',
      input,
    );
    const bank = pickBank(data);
    if (!bank) {
      throw new Error(data.message || 'Failed to save bank details');
    }
    return bank;
  },

  async createWithdrawal(amountInr: number): Promise<{
    withdrawal: Withdrawal;
    otpHint?: string;
  }> {
    const {data} = await apiClient.post<WithdrawalEnvelope>(
      '/receiver/withdrawals',
      {amountInr},
    );
    const withdrawal = pickWithdrawal(data);
    if (!withdrawal) {
      throw new Error(data.message || 'Failed to create withdrawal');
    }
    return {
      withdrawal,
      otpHint: data.otpHint ?? data.data?.otpHint,
    };
  },

  async verifyOtp(
    withdrawalId: string,
    otp: string,
  ): Promise<{withdrawal: Withdrawal; walletBalance?: number}> {
    const {data} = await apiClient.post<WithdrawalEnvelope>(
      `/receiver/withdrawals/${encodeURIComponent(withdrawalId)}/verify-otp`,
      {otp},
    );
    const withdrawal = pickWithdrawal(data);
    if (!withdrawal) {
      throw new Error(data.message || 'Failed to verify OTP');
    }
    return {
      withdrawal,
      walletBalance: data.walletBalance ?? data.data?.walletBalance,
    };
  },

  async resendOtp(withdrawalId: string): Promise<{
    withdrawal: Withdrawal;
    otpHint?: string;
  }> {
    const {data} = await apiClient.post<WithdrawalEnvelope>(
      `/receiver/withdrawals/${encodeURIComponent(withdrawalId)}/resend-otp`,
    );
    const withdrawal = pickWithdrawal(data);
    if (!withdrawal) {
      throw new Error(data.message || 'Failed to resend OTP');
    }
    return {
      withdrawal,
      otpHint: data.otpHint ?? data.data?.otpHint,
    };
  },

  async getWithdrawal(withdrawalId: string): Promise<Withdrawal> {
    const {data} = await apiClient.get<WithdrawalEnvelope>(
      `/receiver/withdrawals/${encodeURIComponent(withdrawalId)}`,
    );
    const withdrawal = pickWithdrawal(data);
    if (!withdrawal) {
      throw new Error(data.message || 'Failed to load withdrawal');
    }
    return withdrawal;
  },

  previewFees(amountInr: number, feeRate = 0.03) {
    if (feeRate === 0.03) {
      return {
        feeInr: calcWithdrawFee(amountInr),
        netInr: calcNetReceive(amountInr),
      };
    }
    const feeInr = Math.round(amountInr * feeRate);
    return {feeInr, netInr: Math.max(0, amountInr - feeInr)};
  },
};

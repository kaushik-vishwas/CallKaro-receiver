import {apiClient} from '@services/api/client';
import {STORAGE_KEYS, storageService} from '@services/storage';
import {ReceiverUser} from '@shared/types';
import {setCallReceiverPercent, setCoinsPerRupee} from '@shared/utils/money';

type AuthEnvelope = {
  token?: string;
  accessToken?: string;
  user?: ReceiverUser;
  coinsPerRupee?: number;
  callSplit?: {receiverPercent?: number};
  data?: {
    token?: string;
    accessToken?: string;
    user?: ReceiverUser;
    coinsPerRupee?: number;
    callSplit?: {receiverPercent?: number};
    mustChangePassword?: boolean;
  };
  mustChangePassword?: boolean;
  message?: string;
};

function pickToken(dto: AuthEnvelope): string | null {
  return (
    dto.token ??
    dto.accessToken ??
    dto.data?.token ??
    dto.data?.accessToken ??
    null
  );
}

function pickUser(dto: AuthEnvelope): ReceiverUser | null {
  const coinsPerRupee = dto.coinsPerRupee ?? dto.data?.coinsPerRupee;
  if (coinsPerRupee !== undefined) {
    setCoinsPerRupee(coinsPerRupee);
  }
  const callSplit = dto.callSplit ?? dto.data?.callSplit;
  if (callSplit) {
    setCallReceiverPercent(callSplit.receiverPercent);
  }
  const user = dto.user ?? dto.data?.user ?? null;
  if (!user?.id) {
    return null;
  }
  return {
    ...user,
    mustChangePassword: Boolean(
      user.mustChangePassword ??
        dto.mustChangePassword ??
        dto.data?.mustChangePassword,
    ),
  };
}

export async function clearAuthToken() {
  await storageService.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  await storageService.removeItem(STORAGE_KEYS.USER_PROFILE);
}

export const authenticationService = {
  async login(email: string, password: string) {
    const {data} = await apiClient.post<AuthEnvelope>('/receiver/login', {
      email,
      password,
    });
    const accessToken = pickToken(data);
    const user = pickUser(data);
    if (!accessToken) {
      throw new Error('Login succeeded but no token was returned');
    }
    await storageService.setItem(STORAGE_KEYS.AUTH_TOKEN, accessToken);
    if (user) {
      await storageService.setItem(
        STORAGE_KEYS.USER_PROFILE,
        JSON.stringify(user),
      );
    }
    return {accessToken, user};
  },

  async updatePassword(newPassword: string, confirmNewPassword: string) {
    const {data} = await apiClient.post<AuthEnvelope>('/receiver/update-password', {
      newPassword,
      confirmNewPassword,
    });
    const user = pickUser(data);
    if (user) {
      await storageService.setItem(
        STORAGE_KEYS.USER_PROFILE,
        JSON.stringify(user),
      );
    }
    return user;
  },

  async getUser() {
    const {data} = await apiClient.get<AuthEnvelope>('/receiver/me');
    const user = pickUser(data);
    if (!user) {
      throw new Error('Failed to load receiver profile');
    }
    await storageService.setItem(
      STORAGE_KEYS.USER_PROFILE,
      JSON.stringify(user),
    );
    return user;
  },

  async getStoredToken() {
    return storageService.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },
};

import {apiClient} from '@services/api/client';
import {STORAGE_KEYS, storageService} from '@services/storage';
import {ReceiverUser} from '@shared/types';
import {config} from '@shared/config';

type ProfileEnvelope = {
  user?: ReceiverUser;
  data?: {user?: ReceiverUser};
  message?: string;
};

function pickUser(dto: ProfileEnvelope): ReceiverUser | null {
  const user = dto.user ?? dto.data?.user ?? null;
  if (!user?.id) {
    return null;
  }
  return user;
}

async function persistUser(user: ReceiverUser) {
  await storageService.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(user));
}

export type UpdateReceiverProfileInput = {
  bio?: string;
  languages?: string[];
  photos?: string[];
};

export const profileService = {
  async getProfile(): Promise<ReceiverUser> {
    const {data} = await apiClient.get<ProfileEnvelope>('/receiver/profile');
    const user = pickUser(data);
    if (!user) {
      throw new Error('Failed to load profile');
    }
    await persistUser(user);
    return user;
  },

  async updateProfile(input: UpdateReceiverProfileInput): Promise<ReceiverUser> {
    const {data} = await apiClient.patch<ProfileEnvelope>(
      '/receiver/profile',
      input,
    );
    const user = pickUser(data);
    if (!user) {
      throw new Error('Failed to update profile');
    }
    await persistUser(user);
    return user;
  },

  async setOnline(isOnline: boolean): Promise<ReceiverUser> {
    const {data} = await apiClient.patch<ProfileEnvelope>('/receiver/online', {
      isOnline,
    });
    const user = pickUser(data);
    if (!user) {
      throw new Error('Failed to update online status');
    }
    await persistUser(user);
    return user;
  },

  async uploadPhoto(localUri: string): Promise<string> {
    const token = await storageService.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const filename = localUri.split('/').pop() || 'profile.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const ext = match?.[1]?.toLowerCase() || 'jpg';
    const type = ext === 'png' ? 'image/png' : 'image/jpeg';

    const formData = new FormData();
    formData.append('file', {
      uri: localUri,
      name: filename.includes('.') ? filename : `photo.${ext}`,
      type,
    } as unknown as Blob);

    const base = config.apiBaseUrl.replace(/\/$/, '');
    const response = await fetch(`${base}/uploads/photo`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? {Authorization: `Bearer ${token}`} : {}),
      },
      body: formData,
    });

    const text = await response.text();
    let json: {
      data?: {url?: string; accessUrl?: string};
      url?: string;
      accessUrl?: string;
      message?: string;
    } = {};
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        throw new Error('Upload returned invalid response');
      }
    }
    if (!response.ok) {
      throw new Error(json.message || `Upload failed (${response.status})`);
    }
    const url =
      json.data?.accessUrl ||
      json.data?.url ||
      json.accessUrl ||
      json.url ||
      '';
    if (!url) {
      throw new Error('Upload succeeded but no URL was returned');
    }
    return url;
  },
};

/**
 * Persistent storage — AsyncStorage with in-memory fallback.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS, accountStorageKey} from '@shared/constants';

export type StorageService = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  clear: () => Promise<void>;
};

const memory = new Map<string, string>();
let useMemoryOnly = false;

function markMemoryOnly(error: unknown): void {
  useMemoryOnly = true;
  console.warn(
    '[storage] AsyncStorage unavailable — using in-memory fallback.',
    error instanceof Error ? error.message : error,
  );
}

export const storageService: StorageService = {
  async getItem(key) {
    if (useMemoryOnly) {
      return memory.get(key) ?? null;
    }
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      markMemoryOnly(error);
      return memory.get(key) ?? null;
    }
  },
  async setItem(key, value) {
    memory.set(key, value);
    if (useMemoryOnly) {
      return;
    }
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      markMemoryOnly(error);
    }
  },
  async removeItem(key) {
    memory.delete(key);
    if (useMemoryOnly) {
      return;
    }
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      markMemoryOnly(error);
    }
  },
  async clear() {
    memory.clear();
    if (useMemoryOnly) {
      return;
    }
    try {
      await AsyncStorage.clear();
    } catch (error) {
      markMemoryOnly(error);
    }
  },
};

export {STORAGE_KEYS, accountStorageKey};

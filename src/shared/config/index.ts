/**
 * Runtime configuration — local backend only.
 *
 * Talks to backend :5000 directly (same as caller). Do not route through Metro /ck-api.
 */
import {Platform} from 'react-native';
import Constants from 'expo-constants';

const LOCAL_API_PORT = 5000;

function getExpoDevHost(): string | null {
  const candidates = [
    Constants.expoConfig?.hostUri,
    Constants.manifest2?.extra?.expoGo?.debuggerHost,
    (Constants as {manifest?: {debuggerHost?: string}}).manifest?.debuggerHost,
    Constants.linkingUri,
  ];

  for (const raw of candidates) {
    if (!raw || typeof raw !== 'string') {
      continue;
    }
    const cleaned = raw.replace(/^[a-z]+:\/\//i, '');
    const host = cleaned.split('/')[0]?.split(':')[0]?.trim();
    if (
      host &&
      host !== 'localhost' &&
      host !== '127.0.0.1' &&
      host !== '0.0.0.0'
    ) {
      return host;
    }
  }

  return null;
}

function resolveApiBaseUrl(): string {
  // Prefer Expo's LAN host so API stays in sync when your PC IP changes.
  const expoHost = getExpoDevHost();
  if (expoHost) {
    return `http://${expoHost}:${LOCAL_API_PORT}/api`;
  }

  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '');
  }

  if (Platform.OS === 'android' && !Constants.isDevice) {
    return `http://10.0.2.2:${LOCAL_API_PORT}/api`;
  }

  return `http://localhost:${LOCAL_API_PORT}/api`;
}

export const config = {
  apiBaseUrl: resolveApiBaseUrl(),
  environment: process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
  enableLogging: process.env.EXPO_PUBLIC_ENABLE_LOGGING === 'true',
} as const;

if (config.enableLogging) {
  console.log(`[config] apiBaseUrl=${config.apiBaseUrl}`);
}

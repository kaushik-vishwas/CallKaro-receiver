import {config} from '@shared/config';

const LOCAL_API_PORT = 5000;

export function resolveSocketUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_SOCKET_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '');
  }

  const base = config.apiBaseUrl.replace(/\/$/, '');
  const ckMatch = base.match(/^(https?:\/\/[^/:]+)(?::\d+)?\/ck-api$/i);
  if (ckMatch) {
    return `${ckMatch[1]}:${LOCAL_API_PORT}`;
  }

  return base.replace(/\/api$/i, '');
}

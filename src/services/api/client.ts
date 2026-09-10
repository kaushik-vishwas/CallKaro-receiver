import {config} from '@shared/config';
import {API_TIMEOUT_MS} from '@shared/constants';
import {STORAGE_KEYS, storageService} from '@services/storage';
import {ApiResponse, RequestConfig} from './types';

const baseURL = config.apiBaseUrl.replace(/\/$/, '');

function joinUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${baseURL}${normalized}`;
}

function isTransportError(message: string): boolean {
  const m = message.toLowerCase();
  return (
    m.includes('network request failed') ||
    m.includes('failed to fetch') ||
    m.includes('network error') ||
    m.includes('load failed')
  );
}

function withQuery(path: string, params?: RequestConfig['params']): string {
  if (!params || Object.keys(params).length === 0) return path;
  const qs = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(
      ([k, v]) =>
        `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`,
    )
    .join('&');
  if (!qs) return path;
  return path.includes('?') ? `${path}&${qs}` : `${path}?${qs}`;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  cfg?: RequestConfig,
): Promise<ApiResponse<T>> {
  const url = joinUrl(withQuery(path, cfg?.params));
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    ...(cfg?.headers as Record<string, string> | undefined),
  };

  const token = await storageService.getItem(STORAGE_KEYS.AUTH_TOKEN);
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (config.enableLogging) {
    console.log(`[API] ${method} ${url}`);
  }

  const controller = new AbortController();
  const timeoutMs = cfg?.timeout ?? API_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    });

    const text = await response.text();
    let data: T = undefined as T;
    if (text) {
      try {
        data = JSON.parse(text) as T;
      } catch {
        throw new Error(
          `Server returned non-JSON (${response.status}). URL: ${url}`,
        );
      }
    }

    if (!response.ok) {
      const payload = data as {message?: string; error?: string} | null;
      throw new Error(
        payload?.message ??
          payload?.error ??
          `Request failed (${response.status})`,
      );
    }

    return {data, status: response.status};
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }

    const detail = error instanceof Error ? error.message : String(error);
    if (!isTransportError(detail) && !detail.startsWith('Could not reach')) {
      throw error instanceof Error ? error : new Error(detail);
    }

    throw new Error(`Could not reach the server (${url}). ${detail}`);
  } finally {
    clearTimeout(timer);
  }
}

export const apiClient = {
  get: <T>(url: string, cfg?: RequestConfig) =>
    request<T>('GET', url, undefined, cfg),
  post: <T>(url: string, body?: unknown, cfg?: RequestConfig) =>
    request<T>('POST', url, body, cfg),
  put: <T>(url: string, body?: unknown, cfg?: RequestConfig) =>
    request<T>('PUT', url, body, cfg),
  patch: <T>(url: string, body?: unknown, cfg?: RequestConfig) =>
    request<T>('PATCH', url, body, cfg),
  delete: <T>(url: string, cfg?: RequestConfig) =>
    request<T>('DELETE', url, undefined, cfg),
};

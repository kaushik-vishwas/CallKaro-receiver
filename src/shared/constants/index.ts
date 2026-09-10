export const APP_NAME = 'Callkaro Receiver';
export const APP_VERSION = '1.0.0';
export const API_TIMEOUT_MS = 30_000;

export const STORAGE_KEYS = {
  AUTH_TOKEN: '@receiver/auth_token',
  USER_PROFILE: '@receiver/user_profile',
  LANGUAGE: '@receiver/language',
  LANGUAGE_SELECTED: '@receiver/language_selected',
  /** Bump to re-show Select Language once after onboarding/nav fixes. */
  ONBOARDING_VERSION: '@receiver/onboarding_version',
  /** Permission walkthrough completed — suffix with `:{userId}`. */
  PERMISSIONS_DONE: '@receiver/permissions_done',
} as const;

/** Account-scoped AsyncStorage key (once-per-account prefs). */
export function accountStorageKey(
  base: string,
  userId: string | null | undefined,
): string {
  return userId ? `${base}:${userId}` : base;
}

export const LANGUAGES = [
  {id: 'en', label: 'English'},
  {id: 'hi', label: 'Hindi'},
  {id: 'kn', label: 'Kannada'},
  {id: 'ml', label: 'Malayalam'},
] as const;

export type LanguageId = (typeof LANGUAGES)[number]['id'];

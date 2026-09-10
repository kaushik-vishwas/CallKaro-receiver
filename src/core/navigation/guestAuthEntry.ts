import {ROUTE_NAMES} from './routeNames';

/** Where AuthStack should open for logged-out users (set by RootNavigator gate). */
export type GuestAuthEntry =
  | typeof ROUTE_NAMES.SELECT_LANGUAGE
  | typeof ROUTE_NAMES.LOGIN;

let guestAuthEntry: GuestAuthEntry = ROUTE_NAMES.SELECT_LANGUAGE;

export function setGuestAuthEntry(route: GuestAuthEntry): void {
  guestAuthEntry = route;
}

export function getGuestAuthEntry(): GuestAuthEntry {
  return guestAuthEntry;
}

export function guestAuthStackKey(route: GuestAuthEntry): string {
  return route === ROUTE_NAMES.LOGIN ? 'guest-login' : 'guest-language';
}

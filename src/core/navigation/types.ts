import {ROUTE_NAMES} from './routeNames';
import type {CallSession} from '@features/video-calling/types/videoCalling.types';

export type AuthStackParamList = {
  [ROUTE_NAMES.SPLASH]: undefined;
  [ROUTE_NAMES.SELECT_LANGUAGE]: undefined;
  [ROUTE_NAMES.LOGIN]: undefined;
  [ROUTE_NAMES.UPDATE_PASSWORD]: undefined;
  [ROUTE_NAMES.ACCOUNT_TRANSITION]: undefined;
};

export type MainTabParamList = {
  [ROUTE_NAMES.DASHBOARD_TAB]: undefined;
  [ROUTE_NAMES.CALLS_TAB]: undefined;
  [ROUTE_NAMES.EARNINGS_TAB]: undefined;
  [ROUTE_NAMES.CHAT_TAB]: undefined;
  [ROUTE_NAMES.PROFILE_TAB]: undefined;
};

export type MainStackParamList = {
  [ROUTE_NAMES.MAIN_TABS]:
    | undefined
    | {screen?: keyof MainTabParamList};
  [ROUTE_NAMES.ANALYTICS]: undefined;
  [ROUTE_NAMES.WITHDRAW]: undefined;
  [ROUTE_NAMES.BANK_DETAILS]: undefined;
  [ROUTE_NAMES.WITHDRAW_VERIFY]: {
    amountInr: number;
    feeInr: number;
    netInr: number;
  };
  [ROUTE_NAMES.WITHDRAW_PROCESSING]: {
    amountInr: number;
    feeInr: number;
    netInr: number;
  };
  [ROUTE_NAMES.TRANSFER_SUCCESS]: {
    amountInr: number;
    feeInr: number;
    netInr: number;
  };
  [ROUTE_NAMES.WALLET_WEEKLY_LIMIT]: undefined;
  [ROUTE_NAMES.WALLET_MIN_BALANCE]: undefined;
  [ROUTE_NAMES.EDIT_PROFILE]: undefined;
  [ROUTE_NAMES.SETTINGS]: undefined;
  [ROUTE_NAMES.CHANGE_PASSWORD]: undefined;
  [ROUTE_NAMES.NOTIFICATION_SETTINGS]: undefined;
  [ROUTE_NAMES.CHANGE_LANGUAGE]: undefined;
  [ROUTE_NAMES.TERMS_CONDITIONS]: undefined;
  [ROUTE_NAMES.DELETE_ACCOUNT]: undefined;
  [ROUTE_NAMES.CONTACT_SUPPORT]: undefined;
  [ROUTE_NAMES.CREATE_SUPPORT_TICKET]: undefined;
  [ROUTE_NAMES.TICKET_SUBMITTED]: {
    ticketId: string;
    fromList?: boolean;
  };
  [ROUTE_NAMES.MY_SUPPORT_TICKETS]: undefined;
  [ROUTE_NAMES.LEADERBOARD]: undefined;
  [ROUTE_NAMES.RANK_IMPROVEMENT]: undefined;
  [ROUTE_NAMES.VIP_ELIGIBILITY]: undefined;
  [ROUTE_NAMES.REFER_AND_EARN]: undefined;
  [ROUTE_NAMES.REFER_HISTORY]: undefined;
  [ROUTE_NAMES.MISSED_CALLS]: undefined;
  [ROUTE_NAMES.CHAT_LIST]: undefined;
  [ROUTE_NAMES.CHAT]: {
    conversationId: string;
    name?: string;
    avatarUrl?: string;
    online?: boolean;
  };
  [ROUTE_NAMES.NOTIFICATIONS]: undefined;
  [ROUTE_NAMES.INCOMING_CALL]: {callId: string};
  [ROUTE_NAMES.VIDEO_CALL]: {callId: string};
  [ROUTE_NAMES.CALL_RECAP]: {
    callId: string;
    session?: CallSession;
  };
};

export type RootStackParamList = {
  [ROUTE_NAMES.AUTH_STACK]: undefined;
  [ROUTE_NAMES.MAIN_STACK]: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

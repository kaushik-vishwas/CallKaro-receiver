export const ROUTE_NAMES = {
  AUTH_STACK: 'AuthStack',
  MAIN_STACK: 'MainStack',
  MAIN_TABS: 'MainTabs',

  SPLASH: 'Splash',
  SELECT_LANGUAGE: 'SelectLanguage',
  LOGIN: 'Login',
  UPDATE_PASSWORD: 'UpdatePassword',
  ACCOUNT_TRANSITION: 'AccountTransition',

  DASHBOARD_TAB: 'DashboardTab',
  CALLS_TAB: 'CallsTab',
  EARNINGS_TAB: 'EarningsTab',
  CHAT_TAB: 'ChatTab',
  PROFILE_TAB: 'ProfileTab',

  HOME: 'Home',

  // Insights (opened from dashboard)
  ANALYTICS: 'Analytics',

  // Wallet / earnings (7 UI screens)
  WITHDRAW: 'Withdraw',
  BANK_DETAILS: 'BankDetails',
  WITHDRAW_VERIFY: 'WithdrawVerify',
  WITHDRAW_PROCESSING: 'WithdrawProcessing',
  TRANSFER_SUCCESS: 'TransferSuccess',
  WALLET_WEEKLY_LIMIT: 'WalletWeeklyLimit',
  WALLET_MIN_BALANCE: 'WalletMinBalance',

  // Profile
  EDIT_PROFILE: 'EditProfile',

  // Settings
  SETTINGS: 'Settings',
  CHANGE_PASSWORD: 'ChangePassword',
  NOTIFICATION_SETTINGS: 'NotificationSettings',
  CHANGE_LANGUAGE: 'ChangeLanguage',
  TERMS_CONDITIONS: 'TermsConditions',
  DELETE_ACCOUNT: 'DeleteAccount',
  CONTACT_SUPPORT: 'ContactSupport',
  CREATE_SUPPORT_TICKET: 'CreateSupportTicket',
  TICKET_SUBMITTED: 'TicketSubmitted',
  MY_SUPPORT_TICKETS: 'MySupportTickets',

  // Leaderboard
  LEADERBOARD: 'Leaderboard',
  RANK_IMPROVEMENT: 'RankImprovement',
  VIP_ELIGIBILITY: 'VipEligibility',

  // Referral
  REFER_AND_EARN: 'ReferAndEarn',
  REFER_HISTORY: 'ReferHistory',

  // Calls
  MISSED_CALLS: 'MissedCalls',
  CHAT_LIST: 'ChatList',
  CHAT: 'Chat',
  NOTIFICATIONS: 'Notifications',
  INCOMING_CALL: 'IncomingCall',
  VIDEO_CALL: 'VideoCall',
  CALL_RECAP: 'CallRecap',
} as const;

export type RouteName = (typeof ROUTE_NAMES)[keyof typeof ROUTE_NAMES];

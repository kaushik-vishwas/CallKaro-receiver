import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '../routeNames';
import {MainStackParamList} from '../types';
import {MainTabs} from '../tabs/MainTabs';
import {
  BankDetailsScreen,
  TransferSuccessScreen,
  WalletMinBalanceScreen,
  WalletWeeklyLimitScreen,
  WithdrawProcessingScreen,
  WithdrawScreen,
  WithdrawVerifyScreen,
} from '@features/wallet/screens';
import {EditProfileScreen} from '@features/profile/screens';
import {
  ChangeLanguageScreen,
  ChangePasswordScreen,
  ContactSupportScreen,
  CreateSupportTicketScreen,
  DeleteAccountScreen,
  MySupportTicketsScreen,
  NotificationSettingsScreen,
  SettingsScreen,
  TermsConditionsScreen,
  TicketSubmittedScreen,
} from '@features/settings/screens';
import {
  LeaderboardScreen,
  RankImprovementScreen,
  VipEligibilityScreen,
} from '@features/leaderboard/screens';
import {MissedCallsScreen} from '@features/calls/screens';
import {ChatListScreen, ChatScreen} from '@features/chat/screens';
import {
  ReferAndEarnScreen,
  ReferHistoryScreen,
} from '@features/referral/screens';
import {NotificationsScreen} from '@features/notifications';
import {AnalyticsScreen} from '@features/analytics/screens';
import {
  CallRecapScreen,
  IncomingCallScreen,
  VideoCallScreen,
} from '@features/video-calling';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainStack(): React.JSX.Element {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name={ROUTE_NAMES.MAIN_TABS} component={MainTabs} />
      <Stack.Screen name={ROUTE_NAMES.ANALYTICS} component={AnalyticsScreen} />
      <Stack.Screen name={ROUTE_NAMES.WITHDRAW} component={WithdrawScreen} />
      <Stack.Screen name={ROUTE_NAMES.BANK_DETAILS} component={BankDetailsScreen} />
      <Stack.Screen
        name={ROUTE_NAMES.WITHDRAW_VERIFY}
        component={WithdrawVerifyScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.WITHDRAW_PROCESSING}
        component={WithdrawProcessingScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.TRANSFER_SUCCESS}
        component={TransferSuccessScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.WALLET_WEEKLY_LIMIT}
        component={WalletWeeklyLimitScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.WALLET_MIN_BALANCE}
        component={WalletMinBalanceScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.EDIT_PROFILE}
        component={EditProfileScreen}
      />
      <Stack.Screen name={ROUTE_NAMES.SETTINGS} component={SettingsScreen} />
      <Stack.Screen
        name={ROUTE_NAMES.CHANGE_PASSWORD}
        component={ChangePasswordScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.NOTIFICATION_SETTINGS}
        component={NotificationSettingsScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.CHANGE_LANGUAGE}
        component={ChangeLanguageScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.TERMS_CONDITIONS}
        component={TermsConditionsScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.DELETE_ACCOUNT}
        component={DeleteAccountScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.CONTACT_SUPPORT}
        component={ContactSupportScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.CREATE_SUPPORT_TICKET}
        component={CreateSupportTicketScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.TICKET_SUBMITTED}
        component={TicketSubmittedScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.MY_SUPPORT_TICKETS}
        component={MySupportTicketsScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.LEADERBOARD}
        component={LeaderboardScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.RANK_IMPROVEMENT}
        component={RankImprovementScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.VIP_ELIGIBILITY}
        component={VipEligibilityScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.REFER_AND_EARN}
        component={ReferAndEarnScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.REFER_HISTORY}
        component={ReferHistoryScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.MISSED_CALLS}
        component={MissedCallsScreen}
      />
      <Stack.Screen name={ROUTE_NAMES.CHAT_LIST} component={ChatListScreen} />
      <Stack.Screen name={ROUTE_NAMES.CHAT} component={ChatScreen} />
      <Stack.Screen
        name={ROUTE_NAMES.NOTIFICATIONS}
        component={NotificationsScreen}
      />
      <Stack.Screen
        name={ROUTE_NAMES.INCOMING_CALL}
        component={IncomingCallScreen}
        options={{gestureEnabled: false, animation: 'fade'}}
      />
      <Stack.Screen
        name={ROUTE_NAMES.VIDEO_CALL}
        component={VideoCallScreen}
        options={{gestureEnabled: false, animation: 'fade'}}
      />
      <Stack.Screen
        name={ROUTE_NAMES.CALL_RECAP}
        component={CallRecapScreen}
        options={{gestureEnabled: false, animation: 'fade'}}
      />
    </Stack.Navigator>
  );
}

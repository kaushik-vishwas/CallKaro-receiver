import React, {useEffect} from 'react';
import {AppState, AppStateStatus} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {ROUTE_NAMES} from '../routeNames';
import {MainTabParamList} from '../types';
import {ReceiverTabBar} from './ReceiverTabBar';
import {DashboardScreen} from '@features/home/screens/DashboardScreen';
import {WalletHomeScreen} from '@features/wallet/screens';
import {ProfileScreen} from '@features/profile/screens';
import {CallsScreen} from '@features/calls/screens';
import {ChatListScreen} from '@features/chat/screens';
import {chatService} from '@features/chat/services/chat.service';

const Tab = createBottomTabNavigator<MainTabParamList>();

function keepPresenceAlive() {
  chatService
    .connect()
    .then(() => chatService.startPresence())
    .catch(() => undefined);
}

export function MainTabs(): React.JSX.Element {
  useEffect(() => {
    keepPresenceAlive();
    const onAppState = (state: AppStateStatus) => {
      if (state === 'active') {
        keepPresenceAlive();
      }
    };
    const sub = AppState.addEventListener('change', onAppState);
    return () => sub.remove();
  }, []);

  return (
    <Tab.Navigator
      tabBar={props => <ReceiverTabBar {...props} />}
      screenOptions={{headerShown: false}}>
      <Tab.Screen
        name={ROUTE_NAMES.DASHBOARD_TAB}
        component={DashboardScreen}
      />
      <Tab.Screen name={ROUTE_NAMES.CALLS_TAB} component={CallsScreen} />
      <Tab.Screen name={ROUTE_NAMES.EARNINGS_TAB} component={WalletHomeScreen} />
      <Tab.Screen name={ROUTE_NAMES.CHAT_TAB} component={ChatListScreen} />
      <Tab.Screen name={ROUTE_NAMES.PROFILE_TAB} component={ProfileScreen} />
    </Tab.Navigator>
  );
}

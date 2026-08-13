import React from 'react';
import {Platform, Pressable, StyleSheet, View} from 'react-native';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useFloatingTabBarMetrics, useScreenInsets} from '@shared/hooks';
import {receiverColors} from '@shared/theme';
import {useTranslation} from '@shared/i18n';
import {
  ChatIcon,
  HomeIcon,
  PhoneIcon,
  UserIcon,
  WalletIcon,
} from '@shared/components/icons';

const TABS = [
  {
    key: ROUTE_NAMES.DASHBOARD_TAB,
    labelKey: 'tabs.dashboard',
    Icon: HomeIcon,
  },
  {
    key: ROUTE_NAMES.CALLS_TAB,
    labelKey: 'tabs.calls',
    Icon: PhoneIcon,
  },
  {
    key: ROUTE_NAMES.EARNINGS_TAB,
    labelKey: 'tabs.earnings',
    Icon: WalletIcon,
  },
  {
    key: ROUTE_NAMES.CHAT_TAB,
    labelKey: 'tabs.chat',
    Icon: ChatIcon,
  },
  {
    key: ROUTE_NAMES.PROFILE_TAB,
    labelKey: 'tabs.profile',
    Icon: UserIcon,
  },
] as const;

export function ReceiverTabBar({
  state,
  navigation,
}: BottomTabBarProps): React.JSX.Element {
  const insets = useScreenInsets();
  const metrics = useFloatingTabBarMetrics(insets.bottom);
  const {t} = useTranslation();

  return (
    <View
      style={[
        styles.wrap,
        {
          paddingHorizontal: metrics.sideGap,
          paddingTop: Math.max(metrics.bottomGap * 0.5, 4),
          paddingBottom: Math.max(insets.bottom, 6) + metrics.bottomGap,
        },
      ]}>
      <View
        style={[
          styles.bar,
          {
            borderRadius: metrics.barRadius,
            paddingHorizontal: metrics.barPaddingX,
            paddingVertical: metrics.barPaddingY,
            minHeight: metrics.barMinHeight,
          },
        ]}>
        {state.routes.map((route, index) => {
          const meta = TABS[index] ?? TABS[0];
          const focused = state.index === index;
          const color = focused
            ? receiverColors.accentPink
            : receiverColors.textMuted;
          const Icon = meta.Icon;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{selected: focused}}
              accessibilityLabel={t(meta.labelKey)}
              hitSlop={4}
              style={[
                styles.tab,
                {
                  paddingVertical: metrics.tabPaddingY,
                  borderRadius: metrics.tabRadius,
                  minHeight: metrics.barMinHeight - metrics.barPaddingY * 2,
                },
                focused && styles.tabActive,
              ]}
              onPress={() => {
                if (!focused) {
                  navigation.navigate(route.name);
                }
              }}>
              <Icon size={metrics.iconSize} color={color} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: receiverColors.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E8E8EA',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#111827',
        shadowOpacity: 0.1,
        shadowRadius: 14,
        shadowOffset: {width: 0, height: 4},
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    maxWidth: 120,
  },
  tabActive: {
    backgroundColor: 'rgba(255, 45, 120, 0.12)',
  },
});

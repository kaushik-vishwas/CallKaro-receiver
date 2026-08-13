import React, {useCallback, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch, useAppSelector} from '@state/types';
import {setUser} from '@features/authentication/store/authentication.slice';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  EyeIcon,
  EyeOffIcon,
  WarningIcon,
} from '@shared/components/icons';
import {useResponsive, useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {WalletHeader} from '../components/WalletChrome';
import {
  WalletTransaction,
  formatInr,
  walletColors,
} from '../constants/walletTheme';
import {
  WalletBreakdownItem,
  WalletSummary,
  walletService,
} from '../services/wallet.service';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;

type WalletVariant = 'default' | 'weeklyLimit' | 'minBalance';

type Props = {
  variant?: WalletVariant;
};

export function WalletHomeScreen({variant = 'default'}: Props): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const insets = useScreenInsets();
  const {ms, isCompact} = useResponsive();
  const user = useAppSelector(state => state.authentication.user);
  const {t} = useTranslation();
  const userRef = useRef(user);
  userRef.current = user;
  const [hidden, setHidden] = useState(false);
  const [showAllTx, setShowAllTx] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);

  const loadWallet = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (mode === 'refresh') {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      try {
        const next = await walletService.getWallet();
        setWallet(next);
        const current = userRef.current;
        if (current) {
          dispatch(
            setUser({
              ...current,
              walletBalance: next.balanceInr,
            }),
          );
        }
      } catch (error) {
        if (mode === 'initial') {
          Alert.alert(
            t('wallet.title'),
            error instanceof Error ? error.message : t('wallet.loadError'),
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [dispatch, t],
  );

  useFocusEffect(
    useCallback(() => {
      loadWallet('initial');
    }, [loadWallet]),
  );

  const liveBalance = Number(
    wallet?.balanceInr ?? user?.walletBalance ?? 0,
  );
  const balance =
    variant === 'minBalance' ? Math.min(1000, liveBalance) : liveBalance;
  const showWithdraw = variant === 'default';
  const breakdown: WalletBreakdownItem[] = wallet?.breakdown ?? [];
  const allTx = wallet?.transactions ?? [];
  const transactions = showAllTx ? allTx : allTx.slice(0, 3);
  const nextWithdrawDays = wallet?.nextWithdrawDays ?? 0;
  const minBalanceInr = wallet?.minBalanceInr ?? 1000;

  const goToStack = (route: string, params?: object) => {
    const parent = navigation.getParent() as
      | {navigate: (name: string, params?: object) => void}
      | undefined;
    if (parent?.navigate) {
      parent.navigate(route, params);
      return;
    }
    (navigation as {navigate: (name: string, params?: object) => void}).navigate(
      route,
      params,
    );
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <WalletHeader
        eyebrow={t('wallet.eyebrow')}
        title={t('wallet.title')}
        onBack={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          }
        }}
        onMore={() => {
          if (variant === 'default') {
            goToStack(ROUTE_NAMES.WALLET_WEEKLY_LIMIT);
          } else if (variant === 'weeklyLimit') {
            goToStack(ROUTE_NAMES.WALLET_MIN_BALANCE);
          }
        }}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: isCompact ? 14 : ms(16),
          paddingBottom: isCompact ? 20 : 28,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadWallet('refresh')}
            tintColor={walletColors.primary}
          />
        }>
        {loading && !wallet ? (
          <ActivityIndicator
            style={{marginTop: 40}}
            color={walletColors.primary}
          />
        ) : (
          <>
            <LinearGradient
              colors={[...walletColors.balanceGradient]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
              style={styles.balanceCard}>
              <View style={styles.balanceTop}>
                <Text style={styles.balanceLabel}>
                  {t('wallet.currentBalance')}
                </Text>
                <Pressable onPress={() => setHidden(v => !v)} hitSlop={8}>
                  {hidden ? (
                    <EyeOffIcon size={18} color="rgba(255,255,255,0.9)" />
                  ) : (
                    <EyeIcon size={18} color="rgba(255,255,255,0.9)" />
                  )}
                </Pressable>
              </View>
              <Text style={styles.balanceAmount}>
                {hidden ? '••••••' : formatInr(balance)}
              </Text>

              {showWithdraw ? (
                <Pressable
                  style={styles.withdrawBtn}
                  onPress={() => goToStack(ROUTE_NAMES.WITHDRAW)}>
                  <Text style={styles.withdrawBtnText}>
                    {t('wallet.withdrawToBank')}
                  </Text>
                </Pressable>
              ) : null}

              {variant === 'weeklyLimit' ? (
                <View style={styles.statusBar}>
                  <Text style={styles.statusText}>
                    {t('wallet.nextWithdraw')}{' '}
                    <Text style={styles.statusWarn}>
                      {nextWithdrawDays > 0
                        ? t('wallet.daysRemaining', {days: nextWithdrawDays})
                        : t('wallet.availableNow')}
                    </Text>
                  </Text>
                </View>
              ) : null}

              {variant === 'minBalance' ? (
                <View style={styles.statusBar}>
                  <View style={styles.statusWarnRow}>
                    <WarningIcon size={14} color={walletColors.warning} />
                    <Text style={styles.statusWarn}>
                      {t('wallet.minRemain', {
                        amount: minBalanceInr.toLocaleString('en-IN'),
                      })}
                    </Text>
                  </View>
                </View>
              ) : null}
            </LinearGradient>

            <Text style={styles.sectionTitle}>{t('wallet.breakdown')}</Text>
            <View style={styles.breakdownCard}>
              {breakdown.length === 0 ? (
                <Text style={styles.emptyText}>{t('wallet.noEarnings')}</Text>
              ) : (
                breakdown.map(item => (
                  <View key={item.id} style={styles.breakRow}>
                    <View style={styles.breakTop}>
                      <Text style={styles.breakLabel}>{item.label}</Text>
                      <Text style={styles.breakAmount}>
                        ₹{item.amountInr.toLocaleString('en-IN')}
                      </Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.min(100, item.ratio * 100)}%`,
                            backgroundColor: item.color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))
              )}
            </View>

            <View style={styles.txHeader}>
              <Text style={styles.sectionTitleInline}>{t('wallet.recentTx')}</Text>
              {allTx.length > 3 ? (
                <Pressable onPress={() => setShowAllTx(v => !v)}>
                  <Text style={styles.viewAll}>
                    {showAllTx ? t('common.viewLess') : t('common.viewAll')}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.txList}>
              {transactions.length === 0 ? (
                <Text style={styles.emptyText}>{t('wallet.noTx')}</Text>
              ) : (
                transactions.map(tx => (
                  <TransactionRow key={tx.id} tx={tx} />
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

export function WalletWeeklyLimitScreen(): React.JSX.Element {
  return <WalletHomeScreen variant="weeklyLimit" />;
}

export function WalletMinBalanceScreen(): React.JSX.Element {
  return <WalletHomeScreen variant="minBalance" />;
}

export function TransactionRow({
  tx,
}: {
  tx: WalletTransaction;
}): React.JSX.Element {
  const income = tx.type === 'income';
  return (
    <View style={styles.txRow}>
      <View
        style={[
          styles.txIcon,
          {
            backgroundColor: income
              ? walletColors.incomeSoft
              : walletColors.withdrawSoft,
          },
        ]}>
        {income ? (
          <ArrowDownIcon size={16} color={walletColors.income} />
        ) : (
          <ArrowUpIcon size={16} color={walletColors.withdraw} />
        )}
      </View>
      <View style={styles.txMeta}>
        <Text style={styles.txTitle}>{tx.title}</Text>
        <Text style={styles.txWhen}>{tx.when}</Text>
      </View>
      <View style={styles.txRight}>
        <Text
          style={[
            styles.txAmount,
            {color: income ? walletColors.income : walletColors.text},
          ]}>
          {income ? '+' : '-'}₹{tx.amountInr.toLocaleString('en-IN')}
        </Text>
        <Text
          style={[
            styles.txStatus,
            {color: income ? walletColors.income : walletColors.textMuted},
          ]}>
          {tx.status}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: walletColors.background},
  balanceCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
  },
  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  balanceAmount: {
    marginTop: 10,
    color: walletColors.white,
    fontSize: 34,
    fontWeight: '800',
  },
  coinsPill: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
  },
  withdrawBtn: {
    marginTop: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
  },
  withdrawBtnText: {
    color: walletColors.white,
    fontWeight: '800',
    fontSize: 14,
  },
  statusBar: {
    marginTop: 14,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 12,
    padding: 10,
  },
  statusText: {color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: '600'},
  statusWarnRow: {flexDirection: 'row', alignItems: 'center', gap: 6},
  statusWarn: {color: '#FECACA', fontWeight: '800', fontSize: 12},
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: walletColors.text,
    marginBottom: 10,
  },
  sectionTitleInline: {
    fontSize: 15,
    fontWeight: '800',
    color: walletColors.text,
  },
  breakdownCard: {
    backgroundColor: walletColors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: walletColors.border,
    padding: 14,
    marginBottom: 18,
    gap: 12,
  },
  breakRow: {gap: 6},
  breakTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakLabel: {fontSize: 13, fontWeight: '600', color: walletColors.textSecondary},
  breakAmount: {fontSize: 13, fontWeight: '800', color: walletColors.text},
  barTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    overflow: 'hidden',
  },
  barFill: {height: '100%', borderRadius: 999},
  txHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  viewAll: {fontSize: 12, fontWeight: '700', color: walletColors.primary},
  txList: {gap: 10},
  emptyText: {
    fontSize: 13,
    color: walletColors.textMuted,
    fontWeight: '600',
    paddingVertical: 8,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: walletColors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: walletColors.border,
    padding: 12,
  },
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txMeta: {flex: 1},
  txTitle: {fontSize: 13, fontWeight: '700', color: walletColors.text},
  txWhen: {fontSize: 11, color: walletColors.textMuted, marginTop: 2},
  txRight: {alignItems: 'flex-end'},
  txAmount: {fontSize: 13, fontWeight: '800'},
  txStatus: {fontSize: 10, fontWeight: '700', marginTop: 2},
});

import React, {useCallback, useRef, useState} from 'react';
import {ActivityIndicator, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, Text, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {LinearGradient} from 'expo-linear-gradient';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';

import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch, useAppSelector} from '@state/types';
import {setUser} from '@features/authentication/store/authentication.slice';

import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BankIcon,
  EyeIcon,
  EyeOffIcon,
  WarningIcon,
} from '@shared/components/icons';

import {useResponsive, useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';

import {
  WalletTransaction,
  walletColors,
} from '../constants/walletTheme';

import {
  WalletBreakdownItem,
  WalletSummary,
  walletService,
} from '../services/wallet.service';
import {formatCoins, inrToCoins} from '@shared/utils/money';

type NavigationProp = NativeStackNavigationProp<
  Record<string, object | undefined>
>;

type WalletVariant = 'default' | 'weeklyLimit' | 'minBalance';

type Props = {
  variant?: WalletVariant;
};

/**
 * WalletHomeScreen
 *
 * UI recreated to closely match the supplied wallet screenshot.
 * Existing wallet API/data/navigation logic is preserved.
 */
export function WalletHomeScreen({
  variant = 'default',
}: Props): React.JSX.Element {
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

  /**
   * Load wallet
   */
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

  /**
   * Existing dynamic wallet values.
   */
  const liveBalance = Number(
    wallet?.balanceInr ?? user?.walletBalance ?? 0,
  );

  const balance =
    variant === 'minBalance'
      ? Math.min(1000, liveBalance)
      : liveBalance;

  const showWithdraw = variant === 'default';

  const breakdown: WalletBreakdownItem[] = wallet?.breakdown ?? [];

  const allTx = wallet?.transactions ?? [];

  const transactions = showAllTx ? allTx : allTx.slice(0, 3);

  const nextWithdrawDays = wallet?.nextWithdrawDays ?? 0;

  const minBalanceInr = wallet?.minBalanceInr ?? 1000;

  /**
   * Navigation helper.
   */
  const goToStack = useCallback(
    (route: string, params?: object) => {
      let nav: NavigationProp | undefined = navigation;

      while (nav) {
        const routeNames = nav.getState()?.routeNames as string[] | undefined;
        if (routeNames?.includes(route)) {
          nav.navigate(route, params);
          return;
        }
        nav = nav.getParent?.() as NavigationProp | undefined;
      }
    },
    [navigation],
  );

  /**
   * Header more button behavior remains unchanged.
   */
  const handleMore = () => {
    if (variant === 'default') {
      goToStack(ROUTE_NAMES.WALLET_WEEKLY_LIMIT);
    } else if (variant === 'weeklyLimit') {
      goToStack(ROUTE_NAMES.WALLET_MIN_BALANCE);
    }
  };

  /**
   * Format balance in coins (withdraw flow stays in ₹).
   */
  const formattedBalance = hidden
    ? '••••••'
    : formatCoins(
        wallet?.balanceCoins ?? inrToCoins(balance),
        {suffix: false},
      );

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top,
        },
      ]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={walletColors.background}
      />

      {/* =========================================================
          HEADER
      ========================================================== */}
      <View style={styles.header}>
        <Pressable
          style={styles.headerCircle}
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            }
          }}
          hitSlop={8}>
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>

        <View style={styles.headerTitles}>
          <Text style={styles.headerEyebrow}>
            {t('wallet.eyebrow')}
          </Text>

          <Text style={styles.headerTitle}>
            {t('wallet.title')}
          </Text>
        </View>

        <Pressable
          style={styles.headerCircle}
          onPress={handleMore}
          hitSlop={8}>
          <Text style={styles.moreDots}>•••</Text>
        </Pressable>
      </View>

      {/* =========================================================
          CONTENT
      ========================================================== */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: isCompact ? 16 : ms(16),
            paddingBottom: isCompact ? 28 : 36,
          },
        ]}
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
            style={styles.loader}
            color={walletColors.primary}
          />
        ) : (
          <>
            {/* =====================================================
                BALANCE CARD
            ====================================================== */}
            <LinearGradient
              colors={[
                '#5620A0',
                '#7722C8',
                '#9C25E8',
              ]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 1}}
              style={styles.balanceCard}>
              
              {/* Decorative glow */}
              <View style={styles.balanceGlow} />

              {/* Balance header */}
              <View style={styles.balanceTop}>
                <Text style={styles.balanceLabel}>
                  {t('wallet.currentBalance')}
                </Text>

                <Pressable
                  onPress={() => setHidden(value => !value)}
                  hitSlop={10}
                  style={styles.eyeButton}>
                  {hidden ? (
                    <EyeOffIcon
                      size={19}
                      color="rgba(255,255,255,0.88)"
                    />
                  ) : (
                    <EyeIcon
                      size={19}
                      color="rgba(255,255,255,0.88)"
                    />
                  )}
                </Pressable>
              </View>

              {/* Balance */}
              <View style={styles.amountRow}>
                <Text style={styles.balanceAmount}>
                  {formattedBalance}
                </Text>
                {!hidden ? (
                  <Text style={styles.balanceUnit}> coins</Text>
                ) : null}
              </View>

              {/* =================================================
                  WITHDRAW BUTTON
              ================================================== */}
              {showWithdraw ? (
                <Pressable
                  style={styles.withdrawBtn}
                  onPress={() => goToStack(ROUTE_NAMES.WITHDRAW)}>
                  <View style={styles.withdrawBtnInner}>
                    <BankIcon size={18} color="#1D1912" />
                    <Text style={styles.withdrawBtnText}>
                      {t('wallet.withdrawToBank')}
                    </Text>
                    <ArrowRightIcon size={18} color="#1D1912" />
                  </View>
                </Pressable>
              ) : null}

              {/* =================================================
                  WEEKLY LIMIT
              ================================================== */}
              {variant === 'weeklyLimit' ? (
                <View style={styles.statusBar}>
                  <Text style={styles.statusText}>
                    {t('wallet.nextWithdraw')}{' '}
                    <Text style={styles.statusWarn}>
                      {nextWithdrawDays > 0
                        ? t('wallet.daysRemaining', {
                            days: nextWithdrawDays,
                          })
                        : t('wallet.availableNow')}
                    </Text>
                  </Text>
                </View>
              ) : null}

              {/* =================================================
                  MINIMUM BALANCE
              ================================================== */}
              {variant === 'minBalance' ? (
                <View style={styles.statusBar}>
                  <View style={styles.statusWarnRow}>
                    <WarningIcon
                      size={14}
                      color={walletColors.warning}
                    />

                    <Text style={styles.statusWarn}>
                      {t('wallet.minRemain', {
                        amount:
                          minBalanceInr.toLocaleString('en-IN'),
                      })}
                    </Text>
                  </View>
                </View>
              ) : null}
            </LinearGradient>

            {/* =====================================================
                EARNINGS BREAKDOWN
            ====================================================== */}
            <View style={styles.breakdownHeader}>
              <Text style={styles.breakdownTitle}>
                {t('wallet.breakdown')}
              </Text>

              <Pressable
                hitSlop={8}
                onPress={() => goToStack(ROUTE_NAMES.ANALYTICS)}>
                <Text style={styles.analyticsText}>
                  View Detailed Analytics
                </Text>
              </Pressable>
            </View>

            <View style={styles.breakdownCard}>
              {breakdown.length === 0 ? (
                <Text style={styles.emptyText}>
                  {t('wallet.noEarnings')}
                </Text>
              ) : (
                breakdown.map(item => (
                  <View
                    key={item.id}
                    style={styles.breakRow}>
                    
                    {/* label + amount */}
                    <View style={styles.breakTop}>
                      <Text style={styles.breakLabel}>
                        {item.label}
                      </Text>

                      <Text style={styles.breakAmount}>
                        {formatCoins(
                          item.amountCoins ?? inrToCoins(item.amountInr),
                        )}
                      </Text>
                    </View>

                    {/* progress */}
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.min(
                              100,
                              item.ratio * 100,
                            )}%`,
                            backgroundColor: item.color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))
              )}
            </View>

            {/* =====================================================
                RECENT TRANSACTIONS HEADER
            ====================================================== */}
            <View style={styles.txHeader}>
              <Text style={styles.sectionTitleInline}>
                {t('wallet.recentTx')}
              </Text>

              {allTx.length > 3 ? (
                <Pressable
                  onPress={() =>
                    setShowAllTx(value => !value)
                  }
                  hitSlop={8}>
                  <Text style={styles.viewAll}>
                    {showAllTx
                      ? t('common.viewLess')
                      : t('common.viewAll')}
                  </Text>
                </Pressable>
              ) : (
                <Text style={styles.viewAll}>
                  {t('common.viewAll')}
                </Text>
              )}
            </View>

            {/* =====================================================
                TRANSACTION CARD
            ====================================================== */}
            <View style={styles.txList}>
              {transactions.length === 0 ? (
                <View style={styles.txEmptyWrap}>
                  <Text style={styles.emptyText}>
                    {t('wallet.noTx')}
                  </Text>
                </View>
              ) : (
                transactions.map((tx, index) => (
                  <TransactionRow
                    key={tx.id}
                    tx={tx}
                    isLast={index === transactions.length - 1}
                  />
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

/* ================================================================
   WEEKLY LIMIT
================================================================ */

export function WalletWeeklyLimitScreen(): React.JSX.Element {
  return <WalletHomeScreen variant="weeklyLimit" />;
}

/* ================================================================
   MIN BALANCE
================================================================ */

export function WalletMinBalanceScreen(): React.JSX.Element {
  return <WalletHomeScreen variant="minBalance" />;
}

/* ================================================================
   TRANSACTION ROW
================================================================ */

export function TransactionRow({
  tx,
  isLast = false,
}: {
  tx: WalletTransaction;
  isLast?: boolean;
}): React.JSX.Element {
  const income = tx.type === 'income';

  return (
    <View
      style={[
        styles.txRow,
        !isLast && styles.txRowBorder,
      ]}>
      
      {/* Icon */}
      <View
        style={[
          styles.txIcon,
          {
            backgroundColor: income
              ? '#E4F3ED'
              : '#FDEAF2',
          },
        ]}>
        {income ? (
          <ArrowDownIcon
            size={17}
            color="#16895A"
          />
        ) : (
          <ArrowUpIcon
            size={17}
            color="#F12671"
          />
        )}
      </View>

      {/* Middle */}
      <View style={styles.txMeta}>
        <Text
          style={styles.txTitle}
          numberOfLines={1}>
          {tx.title}
        </Text>

        <Text style={styles.txWhen}>
          {tx.when}
        </Text>
      </View>

      {/* Right */}
      <View style={styles.txRight}>
        <Text
          style={[
            styles.txAmount,
            {
              color: income
                ? '#14945A'
                : '#17151A',
            },
          ]}>
          {income ? '+' : '-'}
          {income
            ? formatCoins(
                tx.amountCoins ?? inrToCoins(tx.amountInr),
              )
            : `₹${tx.amountInr.toLocaleString('en-IN')}`}
        </Text>

        <Text
          style={[
            styles.txStatus,
            {
              color: income
                ? '#8F9A94'
                : '#9C99A2',
            },
          ]}>
          {tx.status}
        </Text>
      </View>
    </View>
  );
}

/* ================================================================
   STYLES
================================================================ */

const styles = StyleSheet.create({
  /* --------------------------------------------------------------
     ROOT
  -------------------------------------------------------------- */

  root: {
    flex: 1,
    backgroundColor: '#FAF7F9',
  },

  scrollContent: {
    paddingTop: 4,
  },

  loader: {
    marginTop: 60,
  },

  /* --------------------------------------------------------------
     HEADER
  -------------------------------------------------------------- */

  header: {
    height: 76,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF7F9',
  },

  headerCircle: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0EAF0',
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.025,
    shadowRadius: 5,
    elevation: 1,
  },

  backArrow: {
    fontSize: 34,
    lineHeight: 37,
    fontWeight: '300',
    color: '#19171B',
    marginTop: -2,
    marginLeft: -2,
  },

  moreDots: {
    fontSize: 17,
    lineHeight: 18,
    letterSpacing: 1,
    fontWeight: '900',
    color: '#18151A',
    marginTop: -5,
  },

  headerTitles: {
    flex: 1,
    paddingLeft: 14,
  },

  headerEyebrow: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '800',
    letterSpacing: 0.45,
    color: '#77727A',
    textTransform: 'uppercase',
  },

  headerTitle: {
    marginTop: 1,
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '800',
    letterSpacing: -0.7,
    color: '#111014',
  },

  /* --------------------------------------------------------------
     BALANCE CARD
  -------------------------------------------------------------- */

  balanceCard: {
    minHeight: 249,
    borderRadius: 22,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 20,
    marginBottom: 17,
    overflow: 'hidden',

    shadowColor: '#7421C9',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 5,
  },

  balanceGlow: {
    position: 'absolute',
    width: 165,
    height: 165,
    borderRadius: 100,
    right: -35,
    top: -52,
    backgroundColor: 'rgba(255,194,246,0.25)',
  },

  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  balanceLabel: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '500',
    letterSpacing: 0.65,
  },

  eyeButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  amountRow: {
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'baseline',
  },

  balanceAmount: {
    color: '#FFFFFF',
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '800',
    letterSpacing: -1.7,
  },

  balanceUnit: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    marginLeft: 6,
  },

  /* --------------------------------------------------------------
     COINS
  -------------------------------------------------------------- */

  coinsPill: {
    alignSelf: 'flex-start',
    marginTop: 1,
    height: 24,
    paddingLeft: 5,
    paddingRight: 9,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.23)',
    flexDirection: 'row',
    alignItems: 'center',
  },

  coinCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F6C82F',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5,
  },

  coinSymbol: {
    color: '#8B5E00',
    fontSize: 9,
    fontWeight: '900',
  },

  coinsText: {
    color: '#FFFFFF',
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '800',
  },

  /* --------------------------------------------------------------
     WITHDRAW
  -------------------------------------------------------------- */

  withdrawBtn: {
    height: 53,
    borderRadius: 19,
    backgroundColor: '#F4D57A',
    marginTop: 17,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#8A6418',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.17,
    shadowRadius: 8,
    elevation: 3,
  },

  withdrawBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  withdrawBtnText: {
    color: '#1D1912',
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '800',
    letterSpacing: -0.2,
  },

  /* --------------------------------------------------------------
     STATUS
  -------------------------------------------------------------- */

  statusBar: {
    marginTop: 14,
    backgroundColor: 'rgba(0,0,0,0.16)',
    borderRadius: 12,
    padding: 10,
  },

  statusText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '600',
  },

  statusWarnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  statusWarn: {
    color: '#FECACA',
    fontWeight: '800',
    fontSize: 12,
  },

  /* --------------------------------------------------------------
     BREAKDOWN HEADER
  -------------------------------------------------------------- */

  breakdownHeader: {
    height: 26,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  breakdownTitle: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
    color: '#1A171C',
    letterSpacing: -0.25,
  },

  analyticsText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: '#A020EA',
  },

  /* --------------------------------------------------------------
     BREAKDOWN CARD
  -------------------------------------------------------------- */

  breakdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F0EBF0',

    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 17,

    marginBottom: 51,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.035,
    shadowRadius: 10,
    elevation: 1,

    gap: 12,
  },

  breakRow: {
    gap: 7,
  },

  breakTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  breakLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500',
    color: '#3F3A42',
  },

  breakAmount: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    color: '#272329',
  },

  barTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    backgroundColor: '#F1EDF2',
    overflow: 'hidden',
  },

  barFill: {
    height: '100%',
    borderRadius: 999,
  },

  /* --------------------------------------------------------------
     TRANSACTION HEADER
  -------------------------------------------------------------- */

  txHeader: {
    height: 27,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionTitleInline: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
    color: '#1B181D',
    letterSpacing: -0.2,
  },

  viewAll: {
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '500',
    color: '#EF246D',
  },

  /* --------------------------------------------------------------
     TRANSACTION LIST
  -------------------------------------------------------------- */

  txList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F0EBF0',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  txEmptyWrap: {
    paddingHorizontal: 18,
    paddingVertical: 22,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 88,
  },

  txRow: {
    minHeight: 76,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },

  txRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEE9EE',
  },

  txIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  txMeta: {
    flex: 1,
    minWidth: 0,
  },

  txTitle: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    color: '#242027',
    letterSpacing: -0.15,
  },

  txWhen: {
    fontSize: 12,
    lineHeight: 16,
    color: '#9B949D',
    marginTop: 2,
    fontWeight: '400',
  },

  txRight: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },

  txAmount: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '800',
    letterSpacing: -0.15,
  },

  txStatus: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.35,
  },

  /* --------------------------------------------------------------
     EMPTY
  -------------------------------------------------------------- */

  emptyText: {
    fontSize: 13,
    color: walletColors.textMuted,
    fontWeight: '600',
    textAlign: 'center',
  },
});
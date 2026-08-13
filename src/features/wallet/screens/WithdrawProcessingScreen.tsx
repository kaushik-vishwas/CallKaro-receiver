import React, {useEffect} from 'react';
import {StatusBar, StyleSheet, Text, View} from 'react-native';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {ShieldIcon} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {SecureBadge, WalletHeader} from '../components/WalletChrome';
import {formatInr, walletColors} from '../constants/walletTheme';
import {WithdrawalBank} from '../services/wallet.service';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;
type Route = RouteProp<
  {
    params: {
      withdrawalId: string;
      amountInr: number;
      feeInr: number;
      netInr: number;
      utr?: string;
      paidAtLabel?: string;
      walletBalanceAfter?: number | null;
      bank?: WithdrawalBank;
      status?: string;
    };
  },
  'params'
>;

export function WithdrawProcessingScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<Route>();
  const insets = useScreenInsets();
  const amountInr = route.params?.amountInr ?? 0;
  const feeInr = route.params?.feeInr ?? 0;
  const netInr = route.params?.netInr ?? 0;
  const utr = route.params?.utr ?? '';
  const paidAtLabel = route.params?.paidAtLabel ?? '';
  const walletBalanceAfter = route.params?.walletBalanceAfter ?? null;
  const bank = route.params?.bank;
  const withdrawalId = route.params?.withdrawalId ?? '';
  const status = route.params?.status ?? 'pending_review';

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace(ROUTE_NAMES.TRANSFER_SUCCESS, {
        withdrawalId,
        amountInr,
        feeInr,
        netInr,
        utr,
        paidAtLabel,
        walletBalanceAfter,
        bank,
        status,
      });
    }, 2200);
    return () => clearTimeout(timer);
  }, [
    amountInr,
    bank,
    feeInr,
    navigation,
    netInr,
    paidAtLabel,
    status,
    utr,
    walletBalanceAfter,
    withdrawalId,
  ]);

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <WalletHeader
        eyebrow="STEP 3 OF 3"
        title="Processing"
        onBack={() => navigation.goBack()}
        right={<SecureBadge />}
      />

      <View style={styles.center}>
        <View style={styles.rings}>
          <View style={[styles.ring, styles.r3]} />
          <View style={[styles.ring, styles.r2]} />
          <View style={[styles.ring, styles.r1]} />
          <View style={styles.core}>
            <ShieldIcon size={32} color={walletColors.white} />
          </View>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {status === 'paid' ? '• TRANSFERRING TO BANK' : '• UNDER REVIEW'}
          </Text>
        </View>

        <Text style={styles.title}>Processing {formatInr(amountInr, 0)}</Text>
        <Text style={styles.sub}>
          {status === 'paid'
            ? `Your withdrawal is being settled to ${bank?.bankName || 'your bank account'}. This usually completes in a few seconds.`
            : `Your withdrawal was verified and is waiting for admin approval before payout to ${bank?.bankName || 'your bank account'}.`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: walletColors.background},
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  rings: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(124,58,237,0.35)',
  },
  r1: {width: 110, height: 110},
  r2: {width: 140, height: 140},
  r3: {width: 170, height: 170},
  core: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: walletColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: walletColors.processingBg,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 16,
  },
  badgeText: {
    color: walletColors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: walletColors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  sub: {
    fontSize: 14,
    lineHeight: 21,
    color: walletColors.textSecondary,
    textAlign: 'center',
  },
});

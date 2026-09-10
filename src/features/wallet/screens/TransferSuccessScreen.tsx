import React, {useEffect, useRef} from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {CommonActions, RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {CheckIcon, CloseIcon, DownloadIcon} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {useAppDispatch, useAppSelector} from '@state/types';
import {setUser} from '@features/authentication/store/authentication.slice';
import {EMPTY_BANK, formatInr, walletColors} from '../constants/walletTheme';
import {WithdrawalBank} from '../services/wallet.service';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;

type TransferSuccessParams = {
  withdrawalId?: string;
  amountInr: number;
  feeInr?: number;
  netInr: number;
  utr?: string;
  paidAtLabel?: string;
  walletBalanceAfter?: number | null;
  bank?: WithdrawalBank;
  status?: string;
};

type Route = RouteProp<
  {TransferSuccess: TransferSuccessParams},
  'TransferSuccess'
>;

export function TransferSuccessScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<Route>();
  const insets = useScreenInsets();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.authentication.user);
  const userRef = useRef(user);
  userRef.current = user;

  const amountInr = route.params?.amountInr ?? 0;
  const netInr = route.params?.netInr ?? 0;
  const status = route.params?.status || 'paid';
  const underReview =
    status === 'pending_review' || status === 'approved' || !route.params?.utr;
  const utr = route.params?.utr || (underReview ? 'Pending' : '—');
  const paidAtLabel = route.params?.paidAtLabel || new Date().toLocaleString('en-IN');
  const bank = {...EMPTY_BANK, ...(route.params?.bank || {})};
  const updatedWallet =
    route.params?.walletBalanceAfter != null
      ? Number(route.params.walletBalanceAfter)
      : Math.max(0, Number(user?.walletBalance ?? 0) - amountInr);

  useEffect(() => {
    const current = userRef.current;
    if (!current) {
      return;
    }
    if (Number(current.walletBalance ?? 0) === updatedWallet) {
      return;
    }
    dispatch(setUser({...current, walletBalance: updatedWallet}));
  }, [dispatch, updatedWallet]);

  const closeToWallet = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: ROUTE_NAMES.MAIN_TABS,
            state: {
              index: 2,
              routes: [
                {name: ROUTE_NAMES.DASHBOARD_TAB},
                {name: ROUTE_NAMES.CALLS_TAB},
                {name: ROUTE_NAMES.EARNINGS_TAB},
                {name: ROUTE_NAMES.CHAT_TAB},
                {name: ROUTE_NAMES.PROFILE_TAB},
              ],
            },
          },
        ],
      }),
    );
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.topBar}>
        <View style={{width: 36}} />
        <Pressable onPress={closeToWallet} hitSlop={10}>
          <CloseIcon size={20} color={walletColors.text} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 100,
          alignItems: 'center',
        }}>
        <View style={styles.successCircle}>
          <CheckIcon size={34} color={walletColors.white} />
        </View>
        <View style={styles.successPill}>
          <Text style={styles.successPillText}>
            {underReview ? 'Under admin review' : 'Transfer successful'}
          </Text>
        </View>
        <Text style={styles.credited}>
          {underReview
            ? `₹${netInr.toLocaleString('en-IN')} will be sent to ${bank.bankName || 'your bank'} ${bank.accountMasked || ''} after approval.`
            : `Credited to ${bank.bankName || 'your bank'} ${bank.accountMasked || ''}`}
        </Text>

        <View style={styles.receipt}>
          <Row label="Amount requested" value={formatInr(amountInr)} />
          <Row
            label="Transferred to"
            value={`${bank.bankName || 'Bank'} ${bank.accountMasked || ''}`.trim()}
          />
          <Row label="UTR number" value={utr} />
          <Row
            label={underReview ? 'Submitted' : 'Date & time'}
            value={paidAtLabel}
          />
          <View style={styles.divider} />
          <View style={styles.receiveRow}>
            <Text style={styles.receiveLabel}>
              {underReview ? 'You will receive' : 'You received'}
            </Text>
            <Text style={styles.receiveValue}>{formatInr(netInr)}</Text>
          </View>
        </View>

        <View style={styles.walletCard}>
          <Text style={styles.updatedLabel}>UPDATED WALLET</Text>
          <Text style={styles.updatedValue}>{formatInr(updatedWallet)}</Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, {paddingBottom: Math.max(insets.bottom, 16)}]}>
        <Pressable style={styles.cta} onPress={closeToWallet}>
          <DownloadIcon size={18} color={walletColors.white} />
          <Text style={styles.ctaText}>Back to wallet</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Row({label, value}: {label: string; value: string}): React.JSX.Element {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: walletColors.background},
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: walletColors.income,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  successPill: {
    marginTop: 14,
    backgroundColor: walletColors.incomeSoft,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  successPillText: {
    color: '#166534',
    fontWeight: '800',
    fontSize: 12,
  },
  credited: {
    marginTop: 12,
    marginBottom: 18,
    textAlign: 'center',
    fontSize: 14,
    color: walletColors.textSecondary,
    paddingHorizontal: 12,
  },
  receipt: {
    width: '100%',
    backgroundColor: walletColors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: walletColors.border,
    padding: 16,
    gap: 12,
  },
  row: {flexDirection: 'row', justifyContent: 'space-between', gap: 12},
  rowLabel: {fontSize: 13, color: walletColors.textMuted},
  rowValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '700',
    color: walletColors.text,
  },
  divider: {
    height: 1,
    backgroundColor: walletColors.border,
    marginVertical: 4,
  },
  receiveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiveLabel: {fontSize: 14, fontWeight: '700', color: walletColors.text},
  receiveValue: {
    fontSize: 22,
    fontWeight: '800',
    color: walletColors.income,
  },
  walletCard: {
    width: '100%',
    marginTop: 14,
    backgroundColor: walletColors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: walletColors.border,
    padding: 16,
  },
  updatedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: walletColors.textMuted,
    letterSpacing: 0.5,
  },
  updatedValue: {
    marginTop: 6,
    fontSize: 28,
    fontWeight: '800',
    color: walletColors.text,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: walletColors.background,
  },
  cta: {
    backgroundColor: walletColors.primary,
    borderRadius: 28,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {color: walletColors.white, fontSize: 16, fontWeight: '700'},
});

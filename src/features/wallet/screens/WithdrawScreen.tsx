import React, {useCallback, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useMessagePopup} from '@shared/components/MessagePopup';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {BankIcon, CheckIcon, LockIcon, ShieldIcon} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {WalletHeader} from '../components/WalletChrome';
import {StepBar} from '../components/StepBar';
import {
  EMPTY_BANK,
  WITHDRAW_QUICK_AMOUNTS,
  calcNetReceive,
  calcWithdrawFee,
  formatInr,
  walletColors,
} from '../constants/walletTheme';
import {WalletSummary, walletService} from '../services/wallet.service';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;

export function WithdrawScreen(): React.JSX.Element {
  // In-app popup instead of the phone's plain alert.
  const {show: showPopup, popup} = useMessagePopup();
  const Alert = {
    alert: (
      title: string,
      message?: string,
      buttons?: {text: string; style?: string; onPress?: () => void}[],
    ) => {
      const primary = buttons && buttons.length ? buttons[buttons.length - 1] : undefined;
      const secondary = buttons && buttons.length > 1 ? buttons[0] : undefined;
      showPopup({
        title,
        message: message ?? '',
        primaryLabel: primary?.text,
        onPrimary: primary?.onPress,
        secondaryLabel: secondary?.text,
        onSecondary: secondary?.onPress,
      });
    },
  };
  const navigation = useNavigation<NavigationProp>();
  const insets = useScreenInsets();
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [amount, setAmount] = useState(0);

  const feeRate = wallet?.feeRate ?? 0;
  const fee = useMemo(
    () => calcWithdrawFee(amount, feeRate),
    [amount, feeRate],
  );
  const net = useMemo(
    () => calcNetReceive(amount, feeRate),
    [amount, feeRate],
  );
  const maxWithdrawable = wallet?.maxWithdrawable ?? 0;
  const bank = wallet?.bank ?? EMPTY_BANK;
  const balanceInr = wallet?.balanceInr ?? 0;
  const quickAmounts =
    wallet?.quickAmounts?.length
      ? wallet.quickAmounts
      : WITHDRAW_QUICK_AMOUNTS.filter(v => v <= maxWithdrawable);
  const feePct = Math.round(feeRate * 100);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        setLoading(true);
        try {
          const next = await walletService.getWallet();
          if (!alive) {
            return;
          }
          setWallet(next);
          setAmount(prev => {
            if (prev > 0 && prev <= next.maxWithdrawable) {
              return prev;
            }
            return next.maxWithdrawable > 0
              ? Math.min(2000, next.maxWithdrawable)
              : 0;
          });
        } catch (error) {
          if (alive) {
            Alert.alert(
              'Withdraw',
              error instanceof Error ? error.message : 'Failed to load wallet',
            );
          }
        } finally {
          if (alive) {
            setLoading(false);
          }
        }
      })();
      return () => {
        alive = false;
      };
    }, []),
  );

  const onContinue = async () => {
    if (maxWithdrawable <= 0) {
      Alert.alert(
        'No amount available',
        `Your wallet needs more than ₹${(wallet?.minBalanceInr ?? 0).toLocaleString('en-IN')} before you can withdraw.`,
      );
      return;
    }
    if (!(amount > 0)) {
      Alert.alert('Enter amount', 'Choose or enter the amount you want to withdraw.');
      return;
    }
    if (!bank.verified) {
      Alert.alert(
        'Bank details required',
        'Add verified bank details before withdrawing.',
        [
          {text: 'Cancel', style: 'cancel'},
          {
            text: 'Update bank',
            onPress: () => navigation.navigate(ROUTE_NAMES.BANK_DETAILS),
          },
        ],
      );
      return;
    }
    const safe = Math.min(Math.max(amount, 0), maxWithdrawable);
    if (safe < (wallet?.minWithdrawInr ?? 0)) {
      Alert.alert(
        'Amount too low',
        `Minimum withdrawal is ₹${(wallet?.minWithdrawInr ?? 0).toLocaleString('en-IN')}.`,
      );
      return;
    }
    setSubmitting(true);
    try {
      const {withdrawal, otpHint} = await walletService.createWithdrawal(safe);
      navigation.navigate(ROUTE_NAMES.WITHDRAW_VERIFY, {
        withdrawalId: withdrawal.id,
        amountInr: withdrawal.amountInr,
        feeInr: withdrawal.feeInr,
        netInr: withdrawal.netInr,
        bank: withdrawal.bank,
        otpHint,
      });
    } catch (error) {
      Alert.alert(
        'Withdraw',
        error instanceof Error ? error.message : 'Could not start withdrawal',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <WalletHeader
        title="Withdraw"
        onBack={() => navigation.goBack()}
      />
      <StepBar current={1} />

      {loading && !wallet ? (
        <ActivityIndicator
          style={{marginTop: 40}}
          color={walletColors.primary}
        />
      ) : (
        <>
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingBottom: insets.bottom + 120,
            }}
            keyboardShouldPersistTaps="handled">
            <View style={styles.availableRow}>
              <Text style={styles.availableLabel} numberOfLines={1}>Available to withdraw</Text>
              <Text style={styles.availableValue} numberOfLines={1}>{formatInr(balanceInr)}</Text>
            </View>
            <View style={styles.maxPill}>
              <Text style={styles.maxHint} numberOfLines={1}>
                Max {formatInr(maxWithdrawable, 0)} · ₹{(wallet?.minBalanceInr ?? 0).toLocaleString('en-IN')} stays in wallet
              </Text>
            </View>

            <View style={styles.amountCard}>
              <Text style={styles.transferLabel}>YOU&apos;RE TRANSFERRING</Text>
              <View style={styles.amountRow}>
                <Text style={styles.currency}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  keyboardType="number-pad"
                  value={amount ? String(amount) : ''}
                  onChangeText={text => {
                    const n = Number(text.replace(/[^0-9]/g, ''));
                    setAmount(Number.isFinite(n) ? n : 0);
                  }}
                />
              </View>
              <View style={styles.chips}>
                {quickAmounts.map(value => {
                  const active = amount === value;
                return (
                    <Pressable
                      key={value}
                      onPress={() => setAmount(value)}
                      style={[styles.chip, active && styles.chipActive]}>
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}>
                        ₹{value.toLocaleString('en-IN')}
                      </Text>
                    </Pressable>
                  );
                })}
                <Pressable
                  onPress={() => setAmount(maxWithdrawable)}
                  style={[
                    styles.chip,
                    amount === maxWithdrawable && styles.chipActive,
                  ]}>
                  <Text
                    style={[
                      styles.chipText,
                      amount === maxWithdrawable && styles.chipTextActive,
                    ]}>
                    MAX
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.transferHead}>
              <Text style={styles.transferTo}>TRANSFER TO</Text>
              <Pressable
                onPress={() => navigation.navigate(ROUTE_NAMES.BANK_DETAILS)}>
                <Text style={styles.updateBank}>UPDATE BANK DETAILS</Text>
              </Pressable>
            </View>

            <View style={styles.bankCard}>
              <View style={styles.bankIcon}>
                <BankIcon size={22} color={walletColors.primary} />
              </View>
              <View style={{flex: 1}}>
                <Text style={styles.bankName}>
                  {bank.verified
                    ? `${bank.bankName || 'Bank'} - ${bank.accountType || 'Savings'}`
                    : 'No bank linked'}
                </Text>
                <Text style={styles.bankMeta}>
                  {bank.verified
                    ? `Acct ${bank.accountMasked} · IFSC ${bank.ifsc}`
                    : 'Add account details to withdraw'}
                </Text>
              </View>
            </View>
            {bank.verified ? (
              <View style={styles.verified}>
                <CheckIcon size={12} color={walletColors.income} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            ) : (
              <View style={{height: 16}} />
            )}

            <View style={styles.summary}>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Transferred amount</Text>
                <Text style={styles.sumValue}>{formatInr(amount)}</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumLabel}>Platform fee ({feePct}%)</Text>
                <Text style={styles.feeValue}>-{formatInr(fee)}</Text>
              </View>
              <View style={[styles.sumRow, styles.sumTotal]}>
                <Text style={styles.receiveLabel}>You&apos;ll receive</Text>
                <Text style={styles.receiveValue}>{formatInr(net)}</Text>
              </View>
            </View>
          </ScrollView>

          <View
            style={[styles.footer, {paddingBottom: Math.max(insets.bottom, 16)}]}>
            <Pressable
              style={[styles.cta, submitting && styles.ctaDisabled]}
              disabled={submitting}
              onPress={onContinue}>
              {submitting ? (
                <ActivityIndicator color={walletColors.white} />
              ) : (
                <>
                  <LockIcon size={18} color={walletColors.white} />
                  <Text style={styles.ctaText}>Continue to verify</Text>
                </>
              )}
            </Pressable>
            <View style={styles.secureNoteRow}>
              <ShieldIcon size={14} color={walletColors.textMuted} />
              <Text style={styles.secureNote}>
                Bank-grade encryption · RBI compliant
              </Text>
            </View>
          </View>
        </>
      )}
    </View>
    {popup}
    </>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: walletColors.background},
  availableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  availableLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: walletColors.textMuted,
  },
  availableValue: {
    fontSize: 18,
    fontWeight: '800',
    color: walletColors.text,
  },
  maxPill: {
    alignSelf: 'center',
    maxWidth: '100%',
    marginTop: 8,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F3E5FF',
  },
  maxHint: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B5B7A',
    textAlign: 'center',
  },
  amountCard: {
    backgroundColor: walletColors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: walletColors.border,
    marginBottom: 18,
  },
  transferLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: walletColors.textMuted,
    letterSpacing: 0.4,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 14,
  },
  currency: {
    fontSize: 32,
    fontWeight: '800',
    color: walletColors.primary,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 36,
    fontWeight: '800',
    color: walletColors.text,
    padding: 0,
  },
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: walletColors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F9FAFB',
  },
  chipActive: {
    backgroundColor: walletColors.primarySoft,
    borderColor: walletColors.primary,
  },
  chipText: {fontSize: 12, fontWeight: '700', color: walletColors.textSecondary},
  chipTextActive: {color: walletColors.primary},
  transferHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  transferTo: {
    fontSize: 11,
    fontWeight: '700',
    color: walletColors.textMuted,
    letterSpacing: 0.4,
  },
  updateBank: {
    fontSize: 11,
    fontWeight: '800',
    color: walletColors.primary,
  },
  bankCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: walletColors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: walletColors.border,
    padding: 14,
    alignItems: 'center',
  },
  bankIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: walletColors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankName: {fontSize: 14, fontWeight: '800', color: walletColors.text},
  bankMeta: {fontSize: 12, color: walletColors.textSecondary, marginTop: 2},
  verified: {
    alignSelf: 'flex-start',
    marginTop: 8,
    marginBottom: 16,
    backgroundColor: walletColors.incomeSoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    color: walletColors.income,
    fontSize: 11,
    fontWeight: '800',
  },
  summary: {
    backgroundColor: walletColors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: walletColors.border,
    padding: 14,
    gap: 10,
  },
  sumRow: {flexDirection: 'row', justifyContent: 'space-between'},
  sumLabel: {fontSize: 13, color: walletColors.textSecondary},
  sumValue: {fontSize: 13, fontWeight: '700', color: walletColors.text},
  feeValue: {fontSize: 13, fontWeight: '700', color: walletColors.fee},
  sumTotal: {
    borderTopWidth: 1,
    borderTopColor: walletColors.border,
    paddingTop: 10,
    marginTop: 2,
  },
  receiveLabel: {fontSize: 14, fontWeight: '800', color: walletColors.text},
  receiveValue: {fontSize: 15, fontWeight: '800', color: walletColors.receive},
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
  ctaDisabled: {opacity: 0.6},
  ctaText: {color: walletColors.white, fontSize: 16, fontWeight: '700'},
  secureNoteRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secureNote: {
    textAlign: 'center',
    fontSize: 11,
    color: walletColors.textMuted,
    fontWeight: '600',
  },
});

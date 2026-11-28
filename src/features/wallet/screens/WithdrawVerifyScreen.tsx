import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {useMessagePopup} from '@shared/components/MessagePopup';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {BankIcon, CheckIcon} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {WalletHeader} from '../components/WalletChrome';
import {StepBar} from '../components/StepBar';
import {EMPTY_BANK, walletColors} from '../constants/walletTheme';
import {
  WithdrawalBank,
  walletService,
} from '../services/wallet.service';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;
type Route = RouteProp<
  {
    params: {
      withdrawalId: string;
      amountInr: number;
      feeInr: number;
      netInr: number;
      bank?: WithdrawalBank;
      otpHint?: string;
    };
  },
  'params'
>;

const OTP_LEN = 4;
const OTP_TTL_SEC = 5 * 60;

export function WithdrawVerifyScreen(): React.JSX.Element {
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
  const route = useRoute<Route>();
  const insets = useScreenInsets();
  const withdrawalId = route.params?.withdrawalId ?? '';
  const amountInr = route.params?.amountInr ?? 0;
  const feeInr = route.params?.feeInr ?? 0;
  const netInr = route.params?.netInr ?? 0;
  const bank = {
    ...EMPTY_BANK,
    ...(route.params?.bank || {}),
  };
  const [otpHint, setOtpHint] = useState(route.params?.otpHint);

  const [otp, setOtp] = useState(() => Array(OTP_LEN).fill(''));
  const [seconds, setSeconds] = useState(OTP_TTL_SEC);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (seconds <= 0) {
      return;
    }
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const setDigit = (index: number, value: string) => {
    const digit = value.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < OTP_LEN - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const onVerify = async () => {
    const code = otp.join('');
    if (code.length < OTP_LEN) {
      Alert.alert('OTP', `Enter the ${OTP_LEN}-digit OTP to continue.`);
      return;
    }
    if (!withdrawalId) {
      Alert.alert('Withdraw', 'Missing withdrawal. Go back and try again.');
      return;
    }
    setSubmitting(true);
    try {
      const {withdrawal, walletBalance} = await walletService.verifyOtp(
        withdrawalId,
        code,
      );
      navigation.replace(ROUTE_NAMES.WITHDRAW_PROCESSING, {
        withdrawalId: withdrawal.id,
        amountInr: withdrawal.amountInr || amountInr,
        feeInr: withdrawal.feeInr || feeInr,
        netInr: withdrawal.netInr || netInr,
        utr: withdrawal.utr,
        paidAtLabel:
          withdrawal.paidAtLabel || new Date().toLocaleString('en-IN'),
        walletBalanceAfter:
          withdrawal.walletBalanceAfter ?? walletBalance ?? null,
        bank: withdrawal.bank || bank,
        status: withdrawal.status || 'pending_review',
      });
    } catch (error) {
      Alert.alert(
        'Verification failed',
        error instanceof Error ? error.message : 'Invalid OTP',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onResend = async () => {
    if (!withdrawalId || seconds > 0 || resending) {
      return;
    }
    setResending(true);
    try {
      const result = await walletService.resendOtp(withdrawalId);
      setOtpHint(result.otpHint);
      setSeconds(OTP_TTL_SEC);
      setOtp(Array(OTP_LEN).fill(''));
      inputs.current[0]?.focus();
      Alert.alert(
        'OTP sent',
        result.otpHint
          ? `Use OTP ${result.otpHint} (dev)`
          : 'A new OTP has been sent.',
      );
    } catch (error) {
      Alert.alert(
        'Resend failed',
        error instanceof Error ? error.message : 'Could not resend OTP',
      );
    } finally {
      setResending(false);
    }
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <>
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <WalletHeader
        title="Verify identity"
        onBack={() => navigation.goBack()}
      />
      <StepBar current={2} />

      <View style={styles.body}>
        <View style={styles.bankCard}>
          <View style={styles.bankIcon}>
            <BankIcon size={22} color={walletColors.primary} />
          </View>
          <View style={{flex: 1}}>
            <Text style={styles.bankName}>
              {bank.bankName || 'Bank'} - {bank.accountType || 'Savings'}
            </Text>
            <Text style={styles.bankMeta}>
              {bank.holderName || 'Account holder'} · Acct{' '}
              {bank.accountMasked || '----'}
            </Text>
            <Text style={styles.bankMeta}>
              IFSC: {bank.ifsc || '—'}
              {bank.branch ? ` · BRANCH: ${bank.branch}` : ''}
            </Text>
          </View>
        </View>

        <View style={styles.otpHead}>
          <Text style={styles.otpLabel}>Enter OTP</Text>
          <Text style={styles.timer}>
            {mm}:{ss}
          </Text>
        </View>

        <View style={styles.otpRow}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={ref => {
                inputs.current[index] = ref;
              }}
              style={[styles.otpBox, digit ? styles.otpFilled : null]}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={value => setDigit(index, value)}
              onKeyPress={({nativeEvent}) => {
                if (nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
                  inputs.current[index - 1]?.focus();
                }
              }}
            />
          ))}
        </View>

        {otpHint ? (
          <Text style={styles.devHint}>Dev OTP: {otpHint}</Text>
        ) : null}

        <Text style={styles.resend}>
          Didn&apos;t receive code?{' '}
          <Text
            style={[
              styles.resendLink,
              (seconds > 0 || resending) && styles.resendDisabled,
            ]}
            onPress={onResend}>
            {resending ? 'Sending…' : 'Resend OTP'}
          </Text>
        </Text>
      </View>

      <View style={[styles.footer, {paddingBottom: Math.max(insets.bottom, 16)}]}>
        <Pressable
          style={[styles.cta, submitting && styles.ctaDisabled]}
          disabled={submitting}
          onPress={onVerify}>
          {submitting ? (
            <ActivityIndicator color={walletColors.white} />
          ) : (
            <>
              <CheckIcon size={18} color={walletColors.white} />
              <Text style={styles.ctaText}>Verify & proceed</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
    {popup}
    </>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: walletColors.background},
  steps: {flexDirection: 'row', gap: 4},
  seg: {
    width: 18,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
  },
  segOn: {backgroundColor: walletColors.accentPink},
  body: {flex: 1, paddingHorizontal: 16, paddingTop: 8},
  bankCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: walletColors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: walletColors.border,
    padding: 14,
    marginBottom: 24,
  },
  bankIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: walletColors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankName: {fontSize: 14, fontWeight: '800', color: walletColors.text},
  bankMeta: {fontSize: 12, color: walletColors.textSecondary, marginTop: 2},
  otpHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  otpLabel: {fontSize: 14, fontWeight: '700', color: walletColors.text},
  timer: {fontSize: 14, fontWeight: '700', color: walletColors.primary},
  otpRow: {flexDirection: 'row', justifyContent: 'flex-start', gap: 10},
  otpBox: {
    width: 52,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: walletColors.border,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: walletColors.text,
    backgroundColor: walletColors.white,
  },
  otpFilled: {borderColor: walletColors.primary},
  devHint: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: '700',
    color: walletColors.primary,
  },
  resend: {
    marginTop: 16,
    fontSize: 13,
    color: walletColors.textSecondary,
  },
  resendLink: {color: walletColors.primary, fontWeight: '700'},
  resendDisabled: {opacity: 0.45},
  footer: {paddingHorizontal: 16, paddingTop: 8},
  cta: {
    backgroundColor: walletColors.primary,
    borderRadius: 28,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaDisabled: {opacity: 0.7},
  ctaText: {color: walletColors.white, fontSize: 16, fontWeight: '700'},
});

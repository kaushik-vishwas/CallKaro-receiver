import React, {useRef, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch, useAppSelector} from '@state/types';
import {
  clearAuthError,
  loginReceiver,
} from '../store/authentication.slice';
import {AuthHeroForm} from '../components/AuthHeroForm';
import {receiverColors} from '@shared/theme';
import {EyeIcon, EyeOffIcon, LockIcon, MailIcon} from '@shared/components/icons';
import {useTranslation} from '@shared/i18n';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;

/**
 * Android often emits an empty onChangeText when a secure field blurs
 * (e.g. tapping Proceed). Ignore that wipe so credentials stay intact.
 */
function commitFieldText(
  text: string,
  ref: React.MutableRefObject<string>,
  setValue: (value: string) => void,
): void {
  if (text === '' && ref.current.length > 1) {
    return;
  }
  ref.current = text;
  setValue(text);
}

export function LoginScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const status = useAppSelector(state => state.authentication.status);
  const error = useAppSelector(state => state.authentication.error);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef('');
  const passwordRef = useRef('');
  const submitLockRef = useRef(false);
  const loading = submitting || status === 'loading';

  const onProceed = async () => {
    if (submitLockRef.current || loading) {
      return;
    }

    const nextEmail = (emailRef.current || email).trim();
    const nextPassword = passwordRef.current || password;

    if (!nextEmail) {
      Alert.alert(t('login.missingEmailTitle'), t('login.missingEmailBody'));
      return;
    }
    if (!nextPassword) {
      Alert.alert(
        t('login.missingPasswordTitle'),
        t('login.missingPasswordBody'),
      );
      return;
    }

    emailRef.current = nextEmail;
    passwordRef.current = nextPassword;
    setEmail(nextEmail);
    setPassword(nextPassword);
    dispatch(clearAuthError());
    submitLockRef.current = true;
    setSubmitting(true);

    try {
      const result = await dispatch(
        loginReceiver({email: nextEmail, password: nextPassword}),
      );
      if (loginReceiver.fulfilled.match(result)) {
        if (result.payload.mustChangePassword) {
          navigation.replace(ROUTE_NAMES.UPDATE_PASSWORD);
        } else {
          navigation.replace(ROUTE_NAMES.ACCOUNT_TRANSITION);
        }
      } else if (loginReceiver.rejected.match(result)) {
        Alert.alert(
          t('login.failedTitle'),
          result.error.message ?? t('login.failedBody'),
        );
      }
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <AuthHeroForm
      title={t('login.title')}
      subtitle={t('login.subtitle')}
      footer={
        <Pressable onPress={onProceed} disabled={loading}>
          <LinearGradient
            colors={[receiverColors.primary, receiverColors.primaryDark]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.cta}>
            {loading ? (
              <ActivityIndicator color={receiverColors.white} />
            ) : (
              <Text style={styles.ctaText}>{t('login.proceed')}  →</Text>
            )}
          </LinearGradient>
        </Pressable>
      }>
      <View>
        <Text style={styles.label}>
          {t('login.email')} <Text style={styles.req}>*</Text>
        </Text>
        <View style={styles.inputRow}>
          <MailIcon size={18} color={receiverColors.primary} />
          <TextInput
            style={styles.input}
            placeholder="creator@gmail.com"
            placeholderTextColor={receiverColors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="username"
            autoComplete="email"
            value={email}
            editable={!loading}
            onChangeText={text => commitFieldText(text, emailRef, setEmail)}
          />
        </View>
      </View>

      <View>
        <Text style={styles.label}>
          {t('login.password')} <Text style={styles.req}>*</Text>
        </Text>
        <View style={styles.inputRow}>
          <LockIcon size={18} color={receiverColors.primary} />
          <TextInput
            style={styles.input}
            placeholder="At least 8 characters"
            placeholderTextColor={receiverColors.textMuted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            autoComplete="password"
            value={password}
            editable={!loading}
            onChangeText={text => commitFieldText(text, passwordRef, setPassword)}
          />
          <Pressable
            onPress={() => setShowPassword(prev => !prev)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}>
            {showPassword ? (
              <EyeOffIcon size={20} color={receiverColors.textMuted} />
            ) : (
              <EyeIcon size={20} color={receiverColors.textMuted} />
            )}
          </Pressable>
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </AuthHeroForm>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: receiverColors.text,
    marginBottom: 8,
  },
  req: {
    color: receiverColors.primary,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: receiverColors.inputBorder,
    borderRadius: 14,
    paddingHorizontal: 12,
    minHeight: 52,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: receiverColors.text,
    paddingVertical: 12,
  },
  error: {
    color: '#DC2626',
    fontSize: 13,
  },
  cta: {
    borderRadius: 28,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: receiverColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

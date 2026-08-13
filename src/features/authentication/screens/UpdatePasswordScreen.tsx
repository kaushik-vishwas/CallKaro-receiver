import React, {useState} from 'react';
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
import {useAppDispatch} from '@state/types';
import {updateReceiverPassword} from '../store/authentication.slice';
import {AuthHeroForm} from '../components/AuthHeroForm';
import {receiverColors} from '@shared/theme';
import {EyeIcon, EyeOffIcon, LockIcon} from '@shared/components/icons';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;

function PasswordInput({
  label,
  value,
  onChangeText,
  placeholder = '********',
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}): React.JSX.Element {
  const [visible, setVisible] = useState(false);

  return (
    <View>
      <Text style={styles.label}>
        {label} <Text style={styles.req}>*</Text>
      </Text>
      <View style={styles.inputRow}>
        <LockIcon size={18} color={receiverColors.primary} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={receiverColors.textMuted}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          value={value}
          onChangeText={onChangeText}
        />
        <Pressable
          onPress={() => setVisible(prev => !prev)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}>
          {visible ? (
            <EyeOffIcon size={20} color={receiverColors.textMuted} />
          ) : (
            <EyeIcon size={20} color={receiverColors.textMuted} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

export function UpdatePasswordScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const onUpdate = async () => {
    if (password.length < 8) {
      Alert.alert('Weak password', 'Use at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Mismatch', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const result = await dispatch(
        updateReceiverPassword({
          newPassword: password,
          confirmNewPassword: confirm,
        }),
      );
      if (updateReceiverPassword.fulfilled.match(result)) {
        navigation.replace(ROUTE_NAMES.ACCOUNT_TRANSITION);
      } else {
        Alert.alert(
          'Update failed',
          result.error.message ?? 'Could not update password.',
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthHeroForm
      title="Update Password"
      subtitle="For Better Secure."
      footer={
        <Pressable onPress={onUpdate} disabled={loading}>
          <LinearGradient
            colors={[receiverColors.primary, receiverColors.primaryDark]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.cta}>
            {loading ? (
              <ActivityIndicator color={receiverColors.white} />
            ) : (
              <Text style={styles.ctaText}>Update Password  →</Text>
            )}
          </LinearGradient>
        </Pressable>
      }>
      <PasswordInput
        label="Create new Password"
        value={password}
        onChangeText={setPassword}
      />
      <PasswordInput
        label="Confirm new Password"
        value={confirm}
        onChangeText={setConfirm}
      />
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

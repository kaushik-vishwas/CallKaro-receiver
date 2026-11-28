import React, {useMemo, useState} from 'react';
import {ActivityIndicator, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {useNavigation} from '@react-navigation/native';
import {
  CheckIcon,
  CircleOutlineIcon,
  EyeIcon,
  EyeOffIcon,
  RefreshIcon,
} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {settingsService} from '../services/settings.service';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';

function PasswordField({
  label,
  value,
  onChangeText,
  placeholder,
  visible,
  onToggleVisible,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  visible: boolean;
  onToggleVisible: () => void;
}) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputWrap}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={settingsColors.textMuted}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        <Pressable onPress={onToggleVisible} hitSlop={8}>
          {visible ? (
            <EyeOffIcon size={20} color={settingsColors.textMuted} />
          ) : (
            <EyeIcon size={20} color={settingsColors.textMuted} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

export function ChangePasswordScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const insets = useScreenInsets();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const checks = useMemo(
    () => [
      {id: 'len', label: 'Minimum 8 characters', ok: newPassword.length >= 8},
      {
        id: 'upper',
        label: 'One uppercase letter',
        ok: /[A-Z]/.test(newPassword),
      },
      {id: 'num', label: 'One number', ok: /\d/.test(newPassword)},
      {
        id: 'special',
        label: 'One special character',
        ok: /[^A-Za-z0-9]/.test(newPassword),
      },
    ],
    [newPassword],
  );

  const onUpdate = async () => {
    if (!currentPassword) {
      Alert.alert('Current password', 'Enter your current password.');
      return;
    }
    if (checks.some(item => !item.ok)) {
      Alert.alert('Weak password', 'Meet all password requirements.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Mismatch', 'New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await settingsService.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword: confirmPassword,
      });
      Alert.alert('Password updated', 'Your password was changed successfully.', [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } catch (error) {
      Alert.alert(
        'Update failed',
        error instanceof Error ? error.message : 'Could not update password',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title="Change Password" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 28,
        }}>
        <Text style={styles.heading}>Update Password</Text>

        <PasswordField
          label="CURRENT PASSWORD"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Enter current password"
          visible={showCurrent}
          onToggleVisible={() => setShowCurrent(v => !v)}
        />
        <PasswordField
          label="NEW PASSWORD"
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Enter new password"
          visible={showNew}
          onToggleVisible={() => setShowNew(v => !v)}
        />
        <PasswordField
          label="CONFIRM NEW PASSWORD"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Confirm new password"
          visible={showConfirm}
          onToggleVisible={() => setShowConfirm(v => !v)}
        />

        <View style={styles.rules}>
          {checks.map(item => (
            <View key={item.id} style={styles.ruleRow}>
              {item.ok ? (
                <CheckIcon size={16} color="#16A34A" />
              ) : (
                <CircleOutlineIcon size={16} color={settingsColors.textMuted} />
              )}
              <Text style={[styles.ruleText, item.ok && styles.ruleTextOk]}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>

        <Pressable
          style={[styles.cta, loading && {opacity: 0.7}]}
          disabled={loading}
          onPress={onUpdate}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.ctaText}>Update Password</Text>
              <RefreshIcon size={18} color="#fff" />
            </>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: settingsColors.background,
  },
  heading: {
    marginTop: 8,
    marginBottom: 20,
    fontSize: 28,
    fontWeight: '800',
    color: settingsColors.text,
  },
  fieldBlock: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: settingsColors.textMuted,
    marginBottom: 8,
  },
  inputWrap: {
    borderWidth: 1.5,
    borderColor: settingsColors.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: settingsColors.text,
    paddingVertical: 12,
  },
  rules: {
    marginTop: 8,
    marginBottom: 28,
    gap: 10,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ruleText: {
    fontSize: 13,
    color: settingsColors.textSecondary,
  },
  ruleTextOk: {
    color: settingsColors.text,
    fontWeight: '600',
  },
  cta: {
    backgroundColor: settingsColors.primaryDark,
    borderRadius: 14,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});

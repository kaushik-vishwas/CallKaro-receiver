import React, {useCallback, useState} from 'react';
import {ActivityIndicator, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useScreenInsets} from '@shared/hooks';
import {SecureBadge, WalletHeader} from '../components/WalletChrome';
import {walletColors} from '../constants/walletTheme';
import {walletService} from '../services/wallet.service';

export function BankDetailsScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const insets = useScreenInsets();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [holder, setHolder] = useState('');
  const [account, setAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [bankName, setBankName] = useState('');
  const [branch, setBranch] = useState('');

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        setLoading(true);
        try {
          const bank = await walletService.getBank();
          if (!alive) {
            return;
          }
          setHolder(bank.holderName || '');
          setAccount(bank.accountNumber || '');
          setIfsc(bank.ifsc || '');
          setBankName(bank.bankName || '');
          setBranch(bank.branch || '');
        } catch (error) {
          if (alive) {
            Alert.alert(
              'Bank details',
              error instanceof Error
                ? error.message
                : 'Failed to load bank details',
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

  const onSave = async () => {
    setSaving(true);
    try {
      await walletService.updateBank({
        holderName: holder.trim(),
        accountNumber: account.trim(),
        ifsc: ifsc.trim().toUpperCase(),
        bankName: bankName.trim(),
        branch: branch.trim(),
        accountType: 'Savings',
      });
      Alert.alert('Saved', 'Bank details updated.', [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } catch (error) {
      Alert.alert(
        'Save failed',
        error instanceof Error ? error.message : 'Could not save bank details',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <WalletHeader
        title="Bank details"
        onBack={() => navigation.goBack()}
        right={<SecureBadge />}
      />
      {loading ? (
        <ActivityIndicator
          style={{marginTop: 40}}
          color={walletColors.primary}
        />
      ) : (
        <>
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingBottom: insets.bottom + 100,
            }}
            keyboardShouldPersistTaps="handled">
            <Field label="Account holder" value={holder} onChange={setHolder} />
            <Field label="Bank name" value={bankName} onChange={setBankName} />
            <Field
              label="Account number"
              value={account}
              onChange={setAccount}
              keyboard="number-pad"
            />
            <Field label="IFSC" value={ifsc} onChange={setIfsc} autoCap />
            <Field label="Branch (optional)" value={branch} onChange={setBranch} />
          </ScrollView>
          <View
            style={[styles.footer, {paddingBottom: Math.max(insets.bottom, 16)}]}>
            <Pressable
              style={[styles.cta, saving && styles.ctaDisabled]}
              disabled={saving}
              onPress={onSave}>
              {saving ? (
                <ActivityIndicator color={walletColors.white} />
              ) : (
                <Text style={styles.ctaText}>Save bank details</Text>
              )}
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  autoCap,
  keyboard,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoCap?: boolean;
  keyboard?: 'default' | 'number-pad';
}): React.JSX.Element {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        autoCapitalize={autoCap ? 'characters' : 'words'}
        keyboardType={keyboard || 'default'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: walletColors.background},
  field: {marginBottom: 14},
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: walletColors.textMuted,
    marginBottom: 6,
  },
  input: {
    backgroundColor: walletColors.white,
    borderWidth: 1,
    borderColor: walletColors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 50,
    fontSize: 15,
    fontWeight: '600',
    color: walletColors.text,
  },
  footer: {paddingHorizontal: 16, paddingTop: 8},
  cta: {
    backgroundColor: walletColors.primary,
    borderRadius: 28,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaDisabled: {opacity: 0.7},
  ctaText: {color: walletColors.white, fontSize: 16, fontWeight: '700'},
});

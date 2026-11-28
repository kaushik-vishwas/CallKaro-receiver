import React, {useState} from 'react';
import {ActivityIndicator, Modal, Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {useNavigation} from '@react-navigation/native';
import {useAppDispatch} from '@state/types';
import {logoutReceiver} from '@features/authentication/store/authentication.slice';
import {
  CheckCircleIcon,
  ChevronDownIcon,
  RefreshIcon,
} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {settingsService} from '../services/settings.service';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';
import {DELETION_REASONS} from '../constants/legalContent';

export function DeleteAccountScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const insets = useScreenInsets();
  const [reason, setReason] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const onProceed = () => {
    if (!reason) {
      Alert.alert('Select reason', 'Please select a reason for deletion.');
      return;
    }

    Alert.alert(
      'Confirm deletion',
      'This will submit a permanent deletion request for your account.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Proceed',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const message = await settingsService.requestAccountDeletion(reason);
              await dispatch(logoutReceiver());
              Alert.alert('Request submitted', message);
            } catch (error) {
              Alert.alert(
                'Request failed',
                error instanceof Error
                  ? error.message
                  : 'Could not submit deletion request',
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.root, {paddingBottom: insets.bottom + 16}]}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title="Delete your Account?" />

      <View style={styles.content}>
        <Text style={styles.label}>Select Reason for Deletion</Text>
        <Pressable style={styles.select} onPress={() => setPickerOpen(true)}>
          <Text style={[styles.selectText, !reason && styles.placeholder]}>
            {reason || 'Select Reason'}
          </Text>
          <ChevronDownIcon size={18} color={settingsColors.textMuted} />
        </Pressable>

        <View style={styles.warningCard}>
          <Text style={styles.warningTitle}>THIS ACTION CANNOT BE UNDO</Text>
          <View style={styles.warnRow}>
            <CheckCircleIcon size={18} color="#16A34A" />
            <Text style={styles.warnText}>
              Your Account will be permanently Deleted
            </Text>
          </View>
          <View style={styles.warnRow}>
            <CheckCircleIcon size={18} color="#16A34A" />
            <Text style={styles.warnText}>You cannot Recover</Text>
          </View>
          <View style={styles.warnRow}>
            <CheckCircleIcon size={18} color="#16A34A" />
            <Text style={styles.warnText}>
              You can withdraw all your earnings before deletion is completed
            </Text>
          </View>
        </View>

        <Pressable
          style={[styles.deleteBtn, loading && {opacity: 0.7}]}
          disabled={loading}
          onPress={onProceed}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.deleteText}>Proceed to Delete</Text>
              <RefreshIcon size={18} color="#fff" />
            </>
          )}
        </Pressable>
      </View>

      <Modal
        visible={pickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setPickerOpen(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Select Reason</Text>
            {DELETION_REASONS.map(item => (
              <Pressable
                key={item}
                style={styles.sheetRow}
                onPress={() => {
                  setReason(item);
                  setPickerOpen(false);
                }}>
                <Text
                  style={[
                    styles.sheetRowText,
                    reason === item && styles.sheetRowActive,
                  ]}>
                  {item}
                </Text>
              </Pressable>
            ))}
            <Pressable
              style={styles.cancelBtn}
              onPress={() => setPickerOpen(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: settingsColors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: settingsColors.text,
    marginBottom: 10,
  },
  select: {
    borderWidth: 1.5,
    borderColor: settingsColors.inputBorder,
    borderRadius: 12,
    minHeight: 52,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    fontSize: 15,
    color: settingsColors.text,
    fontWeight: '600',
    flex: 1,
  },
  placeholder: {
    color: settingsColors.textMuted,
    fontWeight: '500',
  },
  warningCard: {
    marginTop: 22,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FFF5F5',
    padding: 16,
  },
  warningTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
    color: '#BE123C',
    marginBottom: 14,
  },
  warnRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  warnText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: settingsColors.text,
    fontWeight: '600',
  },
  deleteBtn: {
    marginTop: 'auto',
    backgroundColor: '#E11D48',
    borderRadius: 14,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: settingsColors.text,
    marginBottom: 8,
  },
  sheetRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: settingsColors.border,
  },
  sheetRowText: {
    fontSize: 15,
    color: settingsColors.text,
    fontWeight: '600',
  },
  sheetRowActive: {
    color: settingsColors.primaryDark,
  },
  cancelBtn: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: settingsColors.textSecondary,
  },
});

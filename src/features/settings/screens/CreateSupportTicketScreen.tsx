import React, {useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, Modal, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import * as ImagePicker from 'expo-image-picker';
import {useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppSelector} from '@state/types';
import {useScreenInsets} from '@shared/hooks';
import {
  ArrowRightIcon,
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  DocumentIcon,
} from '@shared/components/icons';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';
import {
  DEFAULT_SUPPORT_CATEGORIES,
  supportService,
} from '../services/support.service';

const DESC_MAX = 500;

type Attachment = {
  type: 'screenshot' | 'document';
  url: string;
  name: string;
};

export function CreateSupportTicketScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const user = useAppSelector(state => state.authentication.user);

  const [categories, setCategories] = useState<string[]>([
    ...DEFAULT_SUPPORT_CATEGORIES,
  ]);
  const [category, setCategory] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    supportService.getCategories().then(setCategories);
  }, []);

  const descCount = useMemo(
    () => Math.min(description.length, DESC_MAX),
    [description],
  );

  const pickAttachment = async (type: 'screenshot' | 'document') => {
    if (attachments.length >= 5) {
      Alert.alert('Attachments', 'You can upload up to 5 files.');
      return;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow photo library access to attach files.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;

    setUploading(true);
    try {
      const url = await supportService.uploadAttachment(result.assets[0].uri);
      setAttachments(prev => [
        ...prev,
        {
          type,
          url,
          name: result.assets[0].fileName || `${type}.jpg`,
        },
      ]);
    } catch (error) {
      Alert.alert(
        'Upload failed',
        error instanceof Error ? error.message : 'Could not upload file',
      );
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async () => {
    if (!category) {
      Alert.alert('Category', 'Please select an issue category.');
      return;
    }
    if (subject.trim().length < 3) {
      Alert.alert('Subject', 'Enter a short title for your issue.');
      return;
    }
    if (description.trim().length < 10) {
      Alert.alert('Description', 'Please describe your issue in more detail.');
      return;
    }

    setSubmitting(true);
    try {
      const ticket = await supportService.createTicket({
        category,
        subject: subject.trim(),
        description: description.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        attachments,
      });
      (navigation as unknown as {
        replace: (name: string, params?: object) => void;
      }).replace(ROUTE_NAMES.TICKET_SUBMITTED, {ticketId: ticket.id});
    } catch (error) {
      Alert.alert(
        'Submit failed',
        error instanceof Error ? error.message : 'Could not create ticket',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title="Create Support Ticket" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 28,
        }}>
        <Text style={styles.label}>Issue Category</Text>
        <Pressable style={styles.select} onPress={() => setPickerOpen(true)}>
          <Text style={[styles.selectText, !category && styles.placeholder]}>
            {category || 'Select a category'}
          </Text>
          <ChevronDownIcon size={18} color={settingsColors.textMuted} />
        </Pressable>

        <Text style={styles.label}>Subject</Text>
        <TextInput
          style={styles.input}
          value={subject}
          onChangeText={setSubject}
          placeholder="Short title of your issue"
          placeholderTextColor={settingsColors.textMuted}
        />

        <Text style={styles.label}>Description</Text>
        <View style={styles.descBox}>
          <TextInput
            style={styles.descInput}
            value={description}
            onChangeText={text => setDescription(text.slice(0, DESC_MAX))}
            placeholder="Describe your issue in detail..."
            placeholderTextColor={settingsColors.textMuted}
            multiline
            textAlignVertical="top"
          />
          <Text style={styles.counter}>
            {descCount} / {DESC_MAX}
          </Text>
        </View>

        <Text style={styles.label}>Attachments (optional)</Text>
        <View style={styles.attachRow}>
          <Pressable
            style={[styles.attachBtn, styles.attachShot]}
            disabled={uploading}
            onPress={() => pickAttachment('screenshot')}>
            <CameraIcon size={22} color={settingsColors.primaryDark} />
            <Text style={[styles.attachText, {color: settingsColors.primaryDark}]}>
              Screenshot
            </Text>
          </Pressable>
          <Pressable
            style={[styles.attachBtn, styles.attachDoc]}
            disabled={uploading}
            onPress={() => pickAttachment('document')}>
            <DocumentIcon size={22} color="#EA580C" />
            <Text style={[styles.attachText, {color: '#EA580C'}]}>Document</Text>
          </Pressable>
        </View>
        {uploading ? (
          <View style={styles.uploadHint}>
            <ActivityIndicator color={settingsColors.primary} size="small" />
            <Text style={styles.uploadHintText}>Uploading…</Text>
          </View>
        ) : null}
        {attachments.map((file, index) => (
          <View key={`${file.url}-${index}`} style={styles.fileRow}>
            <Text style={styles.fileName} numberOfLines={1}>
              {file.name || file.type}
            </Text>
            <Pressable
              onPress={() =>
                setAttachments(prev => prev.filter((_, i) => i !== index))
              }>
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          </View>
        ))}

        <Text style={styles.label}>Mobile Number</Text>
        <TextInput
          style={styles.input}
          value={mobile}
          onChangeText={setMobile}
          placeholder="+91 Mobile Number"
          placeholderTextColor={settingsColors.textMuted}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Email Address"
          placeholderTextColor={settingsColors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Pressable
          style={[styles.submitBtn, submitting && {opacity: 0.7}]}
          disabled={submitting || uploading}
          onPress={onSubmit}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.submitText}>Submit Ticket</Text>
              <ArrowRightIcon size={18} color="#fff" />
            </>
          )}
        </Pressable>
      </ScrollView>

      <Modal
        visible={pickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setPickerOpen(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Issue Category</Text>
            <ScrollView style={{maxHeight: 420}}>
              {categories.map(item => {
                const active = category === item;
                return (
                  <Pressable
                    key={item}
                    style={[styles.sheetRow, active && styles.sheetRowActive]}
                    onPress={() => {
                      setCategory(item);
                      setPickerOpen(false);
                    }}>
                    <Text
                      style={[
                        styles.sheetRowText,
                        active && styles.sheetRowTextActive,
                      ]}>
                      {item}
                    </Text>
                    {active ? (
                      <CheckIcon size={16} color={settingsColors.primaryDark} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: settingsColors.background},
  label: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: '700',
    color: settingsColors.text,
  },
  select: {
    borderWidth: 1.5,
    borderColor: settingsColors.inputBorder,
    borderRadius: 12,
    minHeight: 50,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: settingsColors.text,
  },
  placeholder: {color: settingsColors.textMuted, fontWeight: '500'},
  input: {
    borderWidth: 1.5,
    borderColor: settingsColors.inputBorder,
    borderRadius: 12,
    minHeight: 50,
    paddingHorizontal: 14,
    fontSize: 14,
    color: settingsColors.text,
  },
  descBox: {
    borderWidth: 1.5,
    borderColor: settingsColors.inputBorder,
    borderRadius: 12,
    minHeight: 120,
    padding: 12,
  },
  descInput: {
    minHeight: 80,
    fontSize: 14,
    color: settingsColors.text,
    lineHeight: 20,
  },
  counter: {
    alignSelf: 'flex-end',
    marginTop: 6,
    fontSize: 11,
    color: settingsColors.textMuted,
  },
  attachRow: {flexDirection: 'row', gap: 10},
  attachBtn: {
    flex: 1,
    minHeight: 88,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  attachShot: {backgroundColor: '#F3E8FF'},
  attachDoc: {backgroundColor: '#FFEDD5'},
  attachText: {fontSize: 13, fontWeight: '700'},
  uploadHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  uploadHintText: {fontSize: 12, color: settingsColors.textSecondary},
  fileRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fileName: {flex: 1, fontSize: 12, color: settingsColors.textSecondary},
  remove: {fontSize: 12, fontWeight: '700', color: settingsColors.logout},
  submitBtn: {
    marginTop: 24,
    backgroundColor: settingsColors.primaryDark,
    borderRadius: 999,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitText: {color: '#fff', fontSize: 16, fontWeight: '800'},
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
    paddingBottom: 24,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: settingsColors.text,
    marginBottom: 8,
  },
  sheetRow: {
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetRowActive: {backgroundColor: '#F3E8FF'},
  sheetRowText: {
    fontSize: 14,
    fontWeight: '600',
    color: settingsColors.text,
  },
  sheetRowTextActive: {color: settingsColors.primaryDark},
});

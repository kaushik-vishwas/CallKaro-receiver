import React, {useCallback, useMemo, useState} from 'react';
import {ActivityIndicator, Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {LinearGradient} from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from '@state/types';
import {setUser} from '@features/authentication/store/authentication.slice';
import {useScreenInsets} from '@shared/hooks';
import {
  BackIcon,
  CameraIcon,
  CloseIcon,
  GalleryIcon,
  LockIcon,
  UserIcon,
} from '@shared/components/icons';
import {profileService} from '../services/profile.service';
import {
  ABOUT_MAX_CHARS,
  EDIT_LANGUAGE_OPTIONS,
  profileColors,
} from '../constants/profileTheme';

export function EditProfileScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.authentication.user);

  const [photos, setPhotos] = useState<string[]>([]);
  const [about, setAbout] = useState('');
  const [languages, setLanguages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const hydrate = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await profileService.getProfile();
      dispatch(setUser(profile));
      setPhotos(profile.photos?.length ? [...profile.photos] : []);
      setAbout(profile.bio || '');
      setLanguages(profile.languages?.length ? [...profile.languages] : []);
    } catch (error) {
      Alert.alert(
        'Edit Profile',
        error instanceof Error ? error.message : 'Could not load profile',
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      hydrate();
    }, [hydrate]),
  );

  const fullName = user?.name || '';
  const age = user?.age != null ? String(user.age) : '';
  const gender = user?.gender || '';

  const aboutCount = useMemo(
    () => Math.min(about.length, ABOUT_MAX_CHARS),
    [about],
  );

  const toggleLanguage = (lang: string) => {
    setLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang],
    );
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const pickAndUpload = async (source: 'camera' | 'gallery') => {
    if (photos.length >= 5) {
      Alert.alert('Photos', 'You can upload a maximum of 5 photos.');
      return;
    }

    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Permission needed',
        source === 'camera'
          ? 'Allow camera access to take a profile photo.'
          : 'Allow photo library access to upload photos.',
      );
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.8,
            allowsMultipleSelection: false,
          });

    if (result.canceled || !result.assets?.[0]?.uri) {
      return;
    }

    setUploading(true);
    try {
      const url = await profileService.uploadPhoto(result.assets[0].uri);
      setPhotos(prev => [...prev, url].slice(0, 5));
    } catch (error) {
      Alert.alert(
        'Upload failed',
        error instanceof Error ? error.message : 'Could not upload photo',
      );
    } finally {
      setUploading(false);
    }
  };

  const onUpdate = async () => {
    if (photos.length < 3) {
      Alert.alert('Photos', 'Upload at least 3 profile photos.');
      return;
    }
    if (!languages.length) {
      Alert.alert('Languages', 'Select at least one language.');
      return;
    }

    setSaving(true);
    try {
      const updated = await profileService.updateProfile({
        bio: about.trim(),
        languages,
        photos,
      });
      dispatch(setUser(updated));
      Alert.alert('Profile updated', 'Your profile was saved successfully.', [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } catch (error) {
      Alert.alert(
        'Update failed',
        error instanceof Error ? error.message : 'Could not update profile',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable
          style={styles.headerBtn}
          onPress={() => navigation.goBack()}
          hitSlop={8}>
          <BackIcon size={24} color={profileColors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.headerBtn} />
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={profileColors.primary} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 28,
          }}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Basic Details</Text>
            <View style={styles.managedRow}>
              <UserIcon size={14} color={profileColors.primary} />
              <Text style={styles.managedText}>Managed by Agent</Text>
            </View>
          </View>

          <Text style={styles.fieldLabel}>Full Name</Text>
          <View style={styles.lockedField}>
            <Text style={styles.lockedValue}>{fullName || '—'}</Text>
            <LockIcon size={16} color={profileColors.textMuted} />
          </View>

          <View style={styles.row2}>
            <View style={styles.half}>
              <Text style={styles.fieldLabel}>Age</Text>
              <View style={styles.lockedField}>
                <Text style={styles.lockedValue}>{age || '—'}</Text>
                <LockIcon size={16} color={profileColors.textMuted} />
              </View>
            </View>
            <View style={styles.half}>
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={styles.lockedField}>
                <Text style={styles.lockedValue}>{gender || '—'}</Text>
                <LockIcon size={16} color={profileColors.textMuted} />
              </View>
            </View>
          </View>

          <Text style={styles.requiredTitle}>
            Profile Photos / Videos <Text style={styles.asterisk}>*</Text>
          </Text>
          <Text style={styles.helper}>Upload 3-5 clear photos of yourself</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.photoRow}>
            {photos.map((uri, index) => (
              <View key={`${uri}-${index}`} style={styles.photoWrap}>
                <Image source={{uri}} style={styles.photo} />
                <Pressable
                  style={styles.removePhoto}
                  onPress={() => removePhoto(index)}
                  hitSlop={6}>
                  <CloseIcon size={12} color="#fff" />
                </Pressable>
              </View>
            ))}
          </ScrollView>

          <View style={styles.mediaRow}>
            <Pressable
              style={styles.mediaBtn}
              disabled={uploading}
              onPress={() => pickAndUpload('camera')}>
              <CameraIcon size={20} color={profileColors.text} />
              <Text style={styles.mediaText}>Camera</Text>
            </Pressable>
            <Pressable
              style={styles.mediaBtn}
              disabled={uploading}
              onPress={() => pickAndUpload('gallery')}>
              <GalleryIcon size={20} color={profileColors.text} />
              <Text style={styles.mediaText}>Gallery</Text>
            </Pressable>
          </View>
          {uploading ? (
            <View style={styles.uploadHint}>
              <ActivityIndicator color={profileColors.primary} size="small" />
              <Text style={styles.uploadHintText}>Uploading photo…</Text>
            </View>
          ) : null}

          <Text style={styles.requiredTitle}>About You</Text>
          <Text style={styles.helper}>Tell users what makes you special</Text>
          <View style={styles.aboutBox}>
            <TextInput
              value={about}
              onChangeText={text => setAbout(text.slice(0, ABOUT_MAX_CHARS))}
              multiline
              textAlignVertical="top"
              style={styles.aboutInput}
              placeholder="Write a short bio..."
              placeholderTextColor={profileColors.textMuted}
            />
            <Text style={styles.charCount}>
              {aboutCount}/{ABOUT_MAX_CHARS}
            </Text>
          </View>

          <Text style={styles.requiredTitle}>
            Languages <Text style={styles.asterisk}>*</Text>
          </Text>
          <Text style={styles.helper}>Select all languages you can speak</Text>
          <View style={styles.langGrid}>
            {EDIT_LANGUAGE_OPTIONS.map(lang => {
              const selected = languages.includes(lang);
              return (
                <Pressable
                  key={lang}
                  onPress={() => toggleLanguage(lang)}
                  style={[styles.langChip, selected && styles.langChipOn]}>
                  <Text
                    style={[
                      styles.langChipText,
                      selected && styles.langChipTextOn,
                    ]}>
                    {lang}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={onUpdate}
            disabled={saving || uploading}
            style={styles.updateWrap}>
            <LinearGradient
              colors={[...profileColors.buttonGradient]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.updateBtn}>
              {saving ? (
                <ActivityIndicator color={profileColors.white} />
              ) : (
                <Text style={styles.updateText}>Update Profile</Text>
              )}
            </LinearGradient>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: profileColors.white,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: profileColors.text,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: profileColors.text,
  },
  managedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  managedText: {
    fontSize: 11,
    color: profileColors.textMuted,
    fontWeight: '600',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: profileColors.textSecondary,
    marginBottom: 6,
  },
  lockedField: {
    backgroundColor: profileColors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: profileColors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  lockedValue: {
    fontSize: 15,
    fontWeight: '600',
    color: profileColors.text,
  },
  row2: {
    flexDirection: 'row',
    gap: 12,
  },
  half: {
    flex: 1,
  },
  requiredTitle: {
    marginTop: 6,
    fontSize: 15,
    fontWeight: '800',
    color: profileColors.text,
  },
  asterisk: {
    color: profileColors.danger,
  },
  helper: {
    marginTop: 4,
    marginBottom: 12,
    fontSize: 12,
    color: profileColors.textMuted,
  },
  photoRow: {
    gap: 10,
    paddingBottom: 4,
  },
  photoWrap: {
    width: 88,
    height: 88,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: profileColors.inputBg,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: profileColors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
    marginBottom: 10,
  },
  mediaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: profileColors.border,
    paddingVertical: 14,
    backgroundColor: profileColors.white,
  },
  mediaText: {
    fontSize: 14,
    fontWeight: '700',
    color: profileColors.text,
  },
  uploadHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  uploadHintText: {
    fontSize: 12,
    color: profileColors.textSecondary,
  },
  aboutBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: profileColors.border,
    backgroundColor: profileColors.inputBg,
    minHeight: 110,
    padding: 12,
    marginBottom: 18,
  },
  aboutInput: {
    flex: 1,
    minHeight: 72,
    fontSize: 14,
    color: profileColors.text,
    lineHeight: 20,
  },
  charCount: {
    alignSelf: 'flex-end',
    fontSize: 11,
    color: profileColors.textMuted,
    marginTop: 6,
  },
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  langChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: profileColors.border,
    backgroundColor: profileColors.white,
  },
  langChipOn: {
    backgroundColor: profileColors.primary,
    borderColor: profileColors.primary,
  },
  langChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: profileColors.textSecondary,
  },
  langChipTextOn: {
    color: profileColors.white,
  },
  updateWrap: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  updateBtn: {
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  updateText: {
    color: profileColors.white,
    fontSize: 16,
    fontWeight: '800',
  },
});

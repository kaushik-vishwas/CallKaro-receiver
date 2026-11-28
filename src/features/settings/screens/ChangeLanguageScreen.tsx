import React, {useEffect, useState} from 'react';
import {Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {LinearGradient} from 'expo-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from '@state/types';
import {setLanguage, setLanguageSelected} from '@state/slices/app.slice';
import {LANGUAGES, LanguageId, STORAGE_KEYS} from '@shared/constants';
import {useTranslation, translate} from '@shared/i18n';
import {storageService} from '@services/storage';
import {useScreenInsets} from '@shared/hooks';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';

export function ChangeLanguageScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const insets = useScreenInsets();
  const {t} = useTranslation();
  const current = useAppSelector(state => state.app.language) as LanguageId;
  const [selected, setSelected] = useState<LanguageId>(current || 'en');

  useEffect(() => {
    setSelected(current || 'en');
  }, [current]);

  const onSave = async () => {
    dispatch(setLanguage(selected));
    dispatch(setLanguageSelected(true));
    await storageService.setItem(STORAGE_KEYS.LANGUAGE, selected);
    await storageService.setItem(STORAGE_KEYS.LANGUAGE_SELECTED, '1');
    Alert.alert(
      translate(selected, 'language.updatedTitle'),
      translate(selected, 'language.updatedBody'),
      [
        {
          text: translate(selected, 'language.ok'),
          onPress: () => navigation.goBack(),
        },
      ],
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title={t('language.title')} />
      <View style={[styles.content, {paddingBottom: insets.bottom + 20}]}>
        <Text style={styles.subtitle}>{t('language.subtitle')}</Text>
        <View style={styles.list}>
          {LANGUAGES.map(lang => {
            const active = selected === lang.id;
            return (
              <Pressable
                key={lang.id}
                onPress={() => setSelected(lang.id)}
                style={[styles.option, active && styles.optionActive]}>
                <View style={[styles.radio, active && styles.radioActive]}>
                  {active ? <View style={styles.radioDot} /> : null}
                </View>
                <Text
                  style={[styles.optionText, active && styles.optionTextActive]}>
                  {lang.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable onPress={onSave} style={styles.ctaWrap}>
          <LinearGradient
            colors={[...settingsColors.buttonGradient]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.cta}>
            <Text style={styles.ctaText}>{t('language.save')}</Text>
          </LinearGradient>
        </Pressable>
      </View>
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
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 18,
    fontSize: 14,
    color: settingsColors.textSecondary,
  },
  list: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: settingsColors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  optionActive: {
    borderColor: settingsColors.primary,
    backgroundColor: '#F8EEFF',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: settingsColors.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: settingsColors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: settingsColors.primary,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: settingsColors.text,
  },
  optionTextActive: {
    color: settingsColors.primaryDark,
  },
  ctaWrap: {
    marginTop: 'auto',
  },
  cta: {
    borderRadius: 14,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});

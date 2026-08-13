import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch} from '@state/types';
import {setLanguage, setLanguageSelected} from '@state/slices/app.slice';
import {LANGUAGES, LanguageId, STORAGE_KEYS} from '@shared/constants';
import {translate} from '@shared/i18n';
import {storageService} from '@services/storage';
import {useScreenInsets} from '@shared/hooks';
import {LanguageIcon} from '@shared/components/icons';
import {receiverColors} from '@shared/theme';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;

export function SelectLanguageScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useAppDispatch();
  const insets = useScreenInsets();
  const [selected, setSelected] = useState<LanguageId>('en');

  const copy = useMemo(
    () => ({
      title: translate(selected, 'selectLanguage.title'),
      subtitle: translate(selected, 'selectLanguage.subtitle'),
      continue: translate(selected, 'selectLanguage.continue'),
    }),
    [selected],
  );

  const onContinue = async () => {
    dispatch(setLanguage(selected));
    dispatch(setLanguageSelected(true));
    await storageService.setItem(STORAGE_KEYS.LANGUAGE, selected);
    await storageService.setItem(STORAGE_KEYS.LANGUAGE_SELECTED, '1');
    navigation.replace(ROUTE_NAMES.LOGIN);
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top + 24}]}>
      <View style={styles.content}>
        <View style={styles.iconWrap}>
          <LanguageIcon size={28} color={receiverColors.primary} />
        </View>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>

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
                <Text style={[styles.optionText, active && styles.optionTextActive]}>
                  {lang.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.footer, {paddingBottom: Math.max(insets.bottom, 20)}]}>
        <Pressable onPress={onContinue}>
          <LinearGradient
            colors={[receiverColors.primary, receiverColors.primaryDark]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 0}}
            style={styles.cta}>
            <Text style={styles.ctaText}>{copy.continue}</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: receiverColors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: receiverColors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: receiverColors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: receiverColors.textSecondary,
    textAlign: 'center',
    marginBottom: 28,
  },
  list: {
    width: '100%',
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: receiverColors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  optionActive: {
    borderColor: receiverColors.primary,
    backgroundColor: '#F5F3FF',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: receiverColors.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: receiverColors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: receiverColors.primary,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: receiverColors.text,
  },
  optionTextActive: {
    color: receiverColors.primaryDark,
  },
  footer: {
    paddingHorizontal: 24,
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

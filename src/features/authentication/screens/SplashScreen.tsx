import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useScreenInsets} from '@shared/hooks';
import {APP_VERSION, STORAGE_KEYS} from '@shared/constants';
import {storageService} from '@services/storage';
import {receiverColors} from '@shared/theme';
import {PhoneIcon} from '@shared/components/icons';
import {useTranslation} from '@shared/i18n';

type NavigationProp = NativeStackNavigationProp<Record<string, object | undefined>>;

export function SplashScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp>();
  const insets = useScreenInsets();
  const {t} = useTranslation();

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const languageSelected = await storageService.getItem(
        STORAGE_KEYS.LANGUAGE_SELECTED,
      );
      if (cancelled) {
        return;
      }
      if (languageSelected === '1') {
        navigation.replace(ROUTE_NAMES.LOGIN);
      } else {
        navigation.replace(ROUTE_NAMES.SELECT_LANGUAGE);
      }
    }, 1800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [navigation]);

  return (
    <LinearGradient
      colors={[...receiverColors.splashGradient]}
      start={{x: 0.2, y: 0}}
      end={{x: 0.8, y: 1}}
      style={[styles.root, {paddingTop: insets.top, paddingBottom: insets.bottom}]}>
      <View style={styles.stars} pointerEvents="none">
        {Array.from({length: 18}).map((_, i) => (
          <View
            key={i}
            style={[
              styles.star,
              {
                top: 40 + ((i * 37) % 420),
                left: 16 + ((i * 53) % 320),
                opacity: 0.25 + (i % 4) * 0.12,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.center}>
        <View style={styles.logoBox}>
          <PhoneIcon size={44} color={receiverColors.primary} />
        </View>
        <Text style={styles.brand}>{t('splash.brand')}</Text>
        <Text style={styles.role}>{t('splash.role')}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
        </View>
        <Text style={styles.version}>V {APP_VERSION} · EST. 2026</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  stars: {
    ...StyleSheet.absoluteFillObject,
  },
  star: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: receiverColors.white,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    width: 88,
    height: 88,
    borderRadius: 22,
    backgroundColor: receiverColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  brand: {
    fontSize: 34,
    fontWeight: '800',
    color: receiverColors.white,
  },
  role: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 24,
    gap: 16,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  dotActive: {
    width: 18,
    backgroundColor: receiverColors.white,
  },
  version: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 0.4,
  },
});

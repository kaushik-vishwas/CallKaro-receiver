import React from 'react';
import {StyleSheet, Text, View, StatusBar} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {APP_VERSION} from '@shared/constants';
import {receiverColors} from '@shared/theme';
import {PhoneIcon} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';

/** Pure splash UI — safe to show during bootstrap (no navigation). */
export function SplashView(): React.JSX.Element {
  const insets = useScreenInsets();
  const {t} = useTranslation();

  return (
    <>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient
        colors={receiverColors.splashGradient}
        start={{x: 0.2, y: 0}}
        end={{x: 0.8, y: 1}}
        style={[
          styles.root,
          {paddingTop: insets.top, paddingBottom: insets.bottom},
        ]}>
        {/* Decorative floating circles */}
        <View style={styles.floatingCircles} pointerEvents="none">
          {Array.from({length: 18}).map((_, i) => (
            <View
              key={i}
              style={[
                styles.circle,
                {
                  top: 30 + ((i * 37) % 400),
                  left: 10 + ((i * 53) % 350),
                  width: 6 + ((i * 3) % 12),
                  height: 6 + ((i * 3) % 12),
                  opacity: 0.15 + (i % 4) * 0.08,
                },
              ]}
            />
          ))}
        </View>

        {/* Main content */}
        <View style={styles.container}>
          <View style={styles.center}>
            <View style={styles.logoWrapper}>
              <View style={styles.logoShadow} />
              <View style={styles.logoBox}>
                <PhoneIcon size={68} color={receiverColors.primary} />
                {/* Subtle yellow gradient overlay from bottom-right */}
                <LinearGradient
                  colors={['transparent', 'rgba(255, 215, 0, 0.15)']}
                  start={{x: 0.3, y: 0.3}}
                  end={{x: 1, y: 1}}
                  style={styles.logoGradientOverlay}
                  pointerEvents="none"
                />
              </View>
            </View>
            
            <Text style={styles.brand}>{t('splash.brand')}</Text>
            <Text style={styles.subtitle}>{t('splash.role')}</Text>
          </View>

          {/* Loading dots at bottom */}
          <View style={styles.loadingContainer}>
            <View style={styles.loadingDot} />
            <View style={[styles.loadingDot, styles.loadingDotActive]} />
            <View style={styles.loadingDot} />
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.version}>
            V {APP_VERSION} · EST. 2026
          </Text>
        </View>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  floatingCircles: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: receiverColors.white,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {
    marginBottom: 28,
    alignItems: 'center',
    justifyContent: 'center',
    width: 140,
    height: 140,
  },
  logoShadow: {
    position: 'absolute',
    width: 152,
    height: 152,
    borderRadius: 40,
    backgroundColor: 'rgba(108, 92, 231, 0.3)',
    shadowColor: receiverColors.primary,
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.6,
    shadowRadius: 35,
    elevation: 24,
    top: -6,
    left: -6,
  },
  logoBox: {
    width: 140,
    height: 140,
    borderRadius: 36,
    backgroundColor: receiverColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 16,
    overflow: 'hidden',
  },
  logoGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 36,
  },
  brand: {
    fontSize: 42,
    fontWeight: '800',
    color: receiverColors.white,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.3,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 8,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  loadingDotActive: {
    width: 24,
    backgroundColor: receiverColors.white,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  version: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 0.4,
    fontWeight: '400',
  },
});
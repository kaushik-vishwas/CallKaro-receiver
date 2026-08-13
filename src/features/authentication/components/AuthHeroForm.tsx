import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useScreenInsets} from '@shared/hooks';
import {receiverColors} from '@shared/theme';

type AuthHeroFormProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

export function AuthHeroForm({
  title,
  subtitle,
  children,
  footer,
}: AuthHeroFormProps): React.JSX.Element {
  const insets = useScreenInsets();

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[...receiverColors.gradient]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={[styles.hero, {paddingTop: insets.top + 28}]}>
        <View style={styles.orbWrap} pointerEvents="none">
          <View style={[styles.orb, styles.orbOuter]} />
          <View style={[styles.orb, styles.orbMid]} />
          <View style={styles.floatHeart}>
            <Text style={styles.floatEmoji}>💞</Text>
          </View>
          <View style={styles.floatCam}>
            <Text style={styles.floatEmoji}>📹</Text>
          </View>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </LinearGradient>

      <View style={styles.sheet}>
        <View style={styles.form}>{children}</View>
        <View style={[styles.footer, {paddingBottom: Math.max(insets.bottom, 20)}]}>
          {footer}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: receiverColors.background,
  },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 36,
    minHeight: 220,
  },
  orbWrap: {
    position: 'absolute',
    right: 10,
    top: 40,
    width: 160,
    height: 160,
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  orbOuter: {
    width: 150,
    height: 150,
    right: 0,
    top: 0,
  },
  orbMid: {
    width: 100,
    height: 100,
    right: 25,
    top: 25,
  },
  floatHeart: {
    position: 'absolute',
    right: 70,
    top: 35,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatCam: {
    position: 'absolute',
    right: 20,
    top: 85,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatEmoji: {
    fontSize: 18,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: receiverColors.white,
    marginTop: 18,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
  },
  sheet: {
    flex: 1,
    marginTop: -18,
    backgroundColor: receiverColors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 28,
  },
  form: {
    flex: 1,
    paddingHorizontal: 24,
    gap: 16,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
});

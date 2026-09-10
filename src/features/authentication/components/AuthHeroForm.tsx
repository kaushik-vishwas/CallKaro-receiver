import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useScreenInsets} from '@shared/hooks';
import {CameraIcon, HeartIcon} from '@shared/components/icons';

type AuthHeroFormProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

/**
 * Figma auth shell — purple gradient bubble header + white form sheet.
 * Matches Welcome / Update Password screens 1:1.
 */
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
        colors={['#9F2FF7', '#7B1FA2', '#6A1B9A']}
        locations={[0, 0.5, 1]}
        start={{x: 0.1, y: 0}}
        end={{x: 0.95, y: 1}}
        style={[styles.hero, {paddingTop: insets.top + 28}]}>
        
        {/* Decorative elements */}
        <View style={styles.decor} pointerEvents="none">
          {/* Dotted circles */}
          <View style={[styles.circle, styles.circleLarge]} />
          <View style={[styles.circle, styles.circleMedium]} />
          <View style={[styles.circle, styles.circleSmall]} />
          
          {/* Camera icon centered in the middle of the circle group */}
          <View style={styles.iconCircleCamera}>
            <CameraIcon size={22} color="#971EF1" />
          </View>
          
          {/* Heart icon - outlined (not filled) */}
          <View style={styles.iconCircleHeart}>
            <HeartIcon size={24} color="#971EF1" />
          </View>
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </LinearGradient>

      <View style={styles.sheet}>
        <View style={styles.form}>{children}</View>
        <View
          style={[styles.footer, {paddingBottom: Math.max(insets.bottom, 20)}]}>
          {footer}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 56,
    minHeight: 260,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },
  decor: {
    position: 'absolute',
    right: 0,
    top: 20,
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Decorative dotted circles
  circle: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    borderStyle: 'dotted',
  },
  circleLarge: {
    width: 190,
    height: 190,
    left: '50%',
    top: '50%',
    marginLeft: -95,
    marginTop: -95,
  },
  circleMedium: {
    width: 130,
    height: 130,
    left: '50%',
    top: '50%',
    marginLeft: -65,
    marginTop: -65,
  },
  circleSmall: {
    width: 80,
    height: 80,
    left: '50%',
    top: '50%',
    marginLeft: -40,
    marginTop: -40,
  },
  // Camera icon - centered with lavender background
  iconCircleCamera: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#D8B4FE',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: 'rgba(0,0,0,0.1)',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    left: '50%',
    top: '50%',
    marginLeft: -23,
    marginTop: -23,
  },
  // Heart icon - positioned farther from center with lavender background
  iconCircleHeart: {
    position: 'absolute',
    right: 24,
    top: 24,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#D8B4FE',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    shadowColor: 'rgba(0,0,0,0.1)',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 12,
    letterSpacing: -0.5,
    maxWidth: '72%',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.92)',
    maxWidth: '70%',
  },
  sheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 28,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: 0,
  },
  form: {
    flex: 1,
    paddingHorizontal: 24,
    gap: 18,
    marginTop: 12,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
});
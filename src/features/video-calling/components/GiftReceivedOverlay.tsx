import React, {useEffect, useMemo, useRef} from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {CallGift} from '../types/videoCalling.types';

const AUTO_HIDE_MS = 3500;

type GiftReceivedOverlayProps = {
  gift: CallGift | null;
  onHide: () => void;
};

/** Scale gift emoji by coin value — bigger gifts = bigger animation. */
function scaleForCoins(coins: number): number {
  const value = Math.max(0, Number(coins) || 0);
  if (value >= 20000) return 2.35;
  if (value >= 10000) return 2.05;
  if (value >= 5000) return 1.85;
  if (value >= 1500) return 1.55;
  if (value >= 800) return 1.35;
  if (value >= 400) return 1.2;
  return 1.05;
}

export function GiftReceivedOverlay({
  gift,
  onHide,
}: GiftReceivedOverlayProps): React.JSX.Element | null {
  const onHideRef = useRef(onHide);
  onHideRef.current = onHide;

  const scale = useRef(new Animated.Value(0.2)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;

  const peakScale = useMemo(
    () => scaleForCoins(gift?.coins || 0),
    [gift?.coins],
  );

  useEffect(() => {
    if (!gift) {
      return;
    }

    scale.setValue(0.2);
    opacity.setValue(0);
    burst.setValue(0);

    const enter = Animated.parallel([
      Animated.spring(scale, {
        toValue: peakScale,
        friction: 5,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(burst, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    const pulse = Animated.sequence([
      Animated.timing(scale, {
        toValue: peakScale * 1.08,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: peakScale,
        duration: 280,
        useNativeDriver: true,
      }),
    ]);

    const leave = Animated.parallel([
      Animated.timing(scale, {
        toValue: peakScale * 1.35,
        duration: 420,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 420,
        useNativeDriver: true,
      }),
    ]);

    const showMs = Math.max(900, AUTO_HIDE_MS - 420);
    const timer = setTimeout(() => {
      leave.start(({finished}) => {
        if (finished) {
          onHideRef.current();
        }
      });
    }, showMs);

    enter.start(() => {
      pulse.start();
    });

    return () => {
      clearTimeout(timer);
      scale.stopAnimation();
      opacity.stopAnimation();
      burst.stopAnimation();
    };
  }, [gift, peakScale, scale, opacity, burst]);

  if (!gift) {
    return null;
  }

  const ringScale = burst.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, peakScale * 1.6],
  });
  const ringOpacity = burst.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [0.55, 0.25, 0],
  });

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent>
      <View style={styles.root} pointerEvents="none">
        <Animated.View
          style={[
            styles.ring,
            {
              opacity: ringOpacity,
              transform: [{scale: ringScale}],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.card,
            {
              opacity,
              transform: [{scale}],
            },
          ]}
        >
          {gift.mediaUrl ? (
            <Image
              source={{uri: gift.mediaUrl}}
              style={styles.media}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.emoji}>{gift.emoji || '🎁'}</Text>
          )}
          <Text style={styles.title}>
            {gift.name || 'Gift'}
            {(gift.quantity || 1) > 1 ? ` × ${gift.quantity}` : ''}
          </Text>
          <Text style={styles.coins}>
            +{(gift.coins || 0).toLocaleString('en-IN')} coins
            {gift.receiverInr && gift.receiverInr > 0
              ? ` · ₹${gift.receiverInr.toLocaleString('en-IN', {maximumFractionDigits: 2})}`
              : ''}
          </Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  ring: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: 'rgba(255, 215, 64, 0.85)',
    backgroundColor: 'rgba(255, 215, 64, 0.12)',
  },
  card: {
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 22,
    borderRadius: 24,
    backgroundColor: 'rgba(17, 24, 39, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  emoji: {
    fontSize: 72,
    lineHeight: 84,
    marginBottom: 6,
  },
  media: {
    width: 120,
    height: 120,
    marginBottom: 6,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  coins: {
    marginTop: 6,
    color: '#FBBF24',
    fontSize: 14,
    fontWeight: '700',
  },
});

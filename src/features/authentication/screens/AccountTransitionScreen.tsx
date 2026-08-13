import React, {useEffect, useRef, useState} from 'react';
import {Animated, StyleSheet, Text, View} from 'react-native';
import {useAppDispatch} from '@state/types';
import {completeEntry} from '../store/authentication.slice';
import {useScreenInsets} from '@shared/hooks';
import {CheckIcon, StarIcon} from '@shared/components/icons';
import {receiverColors} from '@shared/theme';

const TRANSITION_MS = 1600;

export function AccountTransitionScreen(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const insets = useScreenInsets();
  const progress = useRef(new Animated.Value(0)).current;
  const completedRef = useRef(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const finish = () => {
      if (completedRef.current) {
        return;
      }
      completedRef.current = true;
      dispatch(completeEntry());
    };

    const id = progress.addListener(({value}) =>
      setPct(Math.round(value * 100)),
    );

    Animated.timing(progress, {
      toValue: 1,
      duration: TRANSITION_MS,
      useNativeDriver: false,
    }).start(({finished}) => {
      if (finished) {
        finish();
      }
    });

    const fallback = setTimeout(finish, TRANSITION_MS + 400);

    return () => {
      progress.removeListener(id);
      clearTimeout(fallback);
      // Do NOT call finish() here — unmount during navigator swaps was
      // completing entry too early and leaving a blank root screen.
    };
  }, [dispatch, progress]);

  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['8%', '100%'],
  });

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <View style={styles.center}>
        <View style={styles.rings}>
          <View style={[styles.ring, styles.ring3]} />
          <View style={[styles.ring, styles.ring2]} />
          <View style={[styles.ring, styles.ring1]} />
          <View style={styles.core}>
            <StarIcon size={28} color={receiverColors.white} />
          </View>
          <View style={styles.check}>
            <CheckIcon size={14} color="#5B3A00" />
          </View>
        </View>

        <Text style={styles.title}>Taking you to the Account</Text>
        <View style={styles.barTrack}>
          <Animated.View style={[styles.barFill, {width}]} />
        </View>
        <Text style={styles.hint}>{pct < 100 ? 'Almost done' : 'Ready'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  rings: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(124,58,237,0.35)',
  },
  ring1: {width: 110, height: 110},
  ring2: {width: 140, height: 140},
  ring3: {width: 170, height: 170},
  core: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: receiverColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    position: 'absolute',
    right: 28,
    top: 28,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: receiverColors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: receiverColors.text,
    textAlign: 'center',
    marginBottom: 22,
  },
  barTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    backgroundColor: '#EDE9FE',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: receiverColors.primary,
  },
  hint: {
    marginTop: 12,
    fontSize: 13,
    color: receiverColors.textMuted,
  },
});

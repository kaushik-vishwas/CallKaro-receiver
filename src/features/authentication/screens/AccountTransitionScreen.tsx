import React, {useEffect, useRef, useState} from 'react';
import {Animated, StyleSheet, Text, View} from 'react-native';
import {useAppDispatch} from '@state/types';
import {completeEntry} from '../store/authentication.slice';
import {useScreenInsets} from '@shared/hooks';
import {CheckIcon, StarIcon} from '@shared/components/icons';

const TRANSITION_MS = 1800;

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

    const fallback = setTimeout(finish, TRANSITION_MS + 500);

    return () => {
      progress.removeListener(id);
      clearTimeout(fallback);
    };
  }, [dispatch, progress]);

  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['10%', '100%'],
  });

  return (
    <View
      style={[
        styles.root,
        {paddingTop: insets.top, paddingBottom: insets.bottom},
      ]}>
      <View style={styles.glow} pointerEvents="none" />
      <View style={styles.center}>
        <View style={styles.rings}>
          <View style={[styles.ring, styles.ring3]} />
          <View style={[styles.ring, styles.ring2]} />
          <View style={[styles.ring, styles.ring1]} />
          <View style={styles.core}>
            <StarIcon size={32} color="#FFFFFF" />
          </View>
          <View style={styles.check}>
            <CheckIcon size={12} color="#FFFFFF" />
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
    backgroundColor: '#FBF7FF',
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(159,47,247,0.04)',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  rings: {
    width: 210,
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(159,47,247,0.32)',
  },
  ring1: {width: 120, height: 120},
  ring2: {width: 156, height: 156},
  ring3: {width: 192, height: 192},
  core: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#9F2FF7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    position: 'absolute',
    right: 40,
    top: 40,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F5C518',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 28,
  },
  barTrack: {
    width: '72%',
    height: 8,
    borderRadius: 999,
    backgroundColor: '#EDE4F7',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#9F2FF7',
  },
  hint: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '500',
    color: '#9F2FF7',
  },
});

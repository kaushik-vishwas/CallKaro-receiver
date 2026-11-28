import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {walletColors} from '../constants/walletTheme';

const STEPS = ['Amount', 'Verify', 'Done'];

/** Three-step progress for the withdrawal flow. `current` is 1, 2 or 3. */
export function StepBar({current}: {current: 1 | 2 | 3}): React.JSX.Element {
  return (
    <View style={styles.wrap}>
      {STEPS.map((label, index) => {
        const step = index + 1;
        const done = step < current;
        const active = step === current;
        return (
          <React.Fragment key={label}>
            {index > 0 ? (
              <View style={[styles.line, (done || active) && styles.lineDone]} />
            ) : null}
            <View style={styles.item}>
              <View
                style={[
                  styles.dot,
                  done && styles.dotDone,
                  active && styles.dotActive,
                ]}>
                <Text
                  style={[
                    styles.dotText,
                    (done || active) && styles.dotTextOn,
                  ]}>
                  {done ? '✓' : String(step)}
                </Text>
              </View>
              <Text style={[styles.label, active && styles.labelActive]}>
                {label}
              </Text>
            </View>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 28,
    paddingTop: 6,
    paddingBottom: 18,
  },
  item: {
    alignItems: 'center',
    width: 64,
  },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#D9D2DF',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActive: {
    borderColor: walletColors.primary,
    backgroundColor: walletColors.primary,
  },
  dotDone: {
    borderColor: walletColors.primary,
    backgroundColor: walletColors.primary,
  },
  dotText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#9CA3AF',
  },
  dotTextOn: {
    color: '#FFFFFF',
  },
  line: {
    flex: 1,
    height: 2,
    marginTop: 12,
    backgroundColor: '#E5E0EA',
    borderRadius: 1,
  },
  lineDone: {
    backgroundColor: walletColors.primary,
  },
  label: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  labelActive: {
    color: walletColors.text,
  },
});

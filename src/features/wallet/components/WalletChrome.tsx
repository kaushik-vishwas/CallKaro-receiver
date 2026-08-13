import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {BackIcon, LockIcon, MoreIcon} from '@shared/components/icons';
import {walletColors} from '../constants/walletTheme';

type WalletHeaderProps = {
  title: string;
  eyebrow?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  onMore?: () => void;
};

export function WalletHeader({
  title,
  eyebrow,
  onBack,
  right,
  onMore,
}: WalletHeaderProps): React.JSX.Element {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        style={styles.side}
        hitSlop={10}
        disabled={!onBack}>
        {onBack ? <BackIcon size={22} color={walletColors.text} /> : null}
      </Pressable>
      <View style={styles.center}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={[styles.side, styles.sideRight]}>
        {right ??
          (onMore ? (
            <Pressable onPress={onMore} hitSlop={10} style={styles.moreBtn}>
              <MoreIcon size={20} color={walletColors.text} />
            </Pressable>
          ) : null)}
      </View>
    </View>
  );
}

export function SecureBadge(): React.JSX.Element {
  return (
    <View style={styles.secure}>
      <LockIcon size={12} color={walletColors.secureGold} />
      <Text style={styles.secureText}>SECURE</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  side: {
    width: 56,
    minHeight: 36,
    justifyContent: 'center',
    paddingLeft: 8,
  },
  sideRight: {
    alignItems: 'flex-end',
    paddingLeft: 0,
    paddingRight: 8,
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: walletColors.textMuted,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: walletColors.text,
  },
  moreBtn: {
    paddingRight: 0,
  },
  secure: {
    backgroundColor: walletColors.secureBg,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  secureText: {
    fontSize: 10,
    fontWeight: '800',
    color: walletColors.secureGold,
  },
});

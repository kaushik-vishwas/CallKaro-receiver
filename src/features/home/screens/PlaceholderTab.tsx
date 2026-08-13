import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useScreenInsets} from '@shared/hooks';
import {receiverColors} from '@shared/theme';

type PlaceholderTabProps = {
  title: string;
  subtitle?: string;
};

export function PlaceholderTab({
  title,
  subtitle = 'Coming soon',
}: PlaceholderTabProps): React.JSX.Element {
  const insets = useScreenInsets();
  return (
    <View style={[styles.root, {paddingTop: insets.top + 32}]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: receiverColors.background,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: receiverColors.text,
  },
  sub: {
    marginTop: 8,
    fontSize: 14,
    color: receiverColors.textSecondary,
  },
});

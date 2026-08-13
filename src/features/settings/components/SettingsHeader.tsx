import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useScreenInsets} from '@shared/hooks';
import {BackIcon} from '@shared/components/icons';
import {settingsColors} from '../constants/settingsTheme';

type Props = {
  title: string;
};

export function SettingsHeader({title}: Props): React.JSX.Element {
  const navigation = useNavigation();
  const insets = useScreenInsets();

  return (
    <View style={[styles.header, {paddingTop: insets.top}]}>
      <Pressable
        style={styles.backBtn}
        onPress={() => navigation.goBack()}
        hitSlop={8}>
        <BackIcon size={24} color={settingsColors.text} />
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.backBtn} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 8,
    backgroundColor: settingsColors.background,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
    color: settingsColors.text,
  },
});

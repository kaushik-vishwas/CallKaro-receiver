import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {
  BackIcon,
  CheckIcon,
  CrownIcon,
} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';

const LEVELS = [
  {id: 'l1', label: 'Level 1', hours: '20 Hours', done: true},
  {id: 'l2', label: 'Level 2', hours: '25 Hours', done: true},
  {id: 'l3', label: 'Level 3', hours: '30 Hours', done: true},
  {id: 'vip', label: 'VIP', hours: '35 Hours', done: false, isVip: true},
] as const;

export function VipEligibilityScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable style={styles.headerBtn} onPress={() => navigation.goBack()}>
          <BackIcon size={22} color="#111827" />
        </Pressable>
        <Text style={styles.headerTitle}>VIP eligibility</Text>
        <View style={styles.headerBtn} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 28,
        }}>
        <LinearGradient
          colors={['#3B0A2E', '#5B1A4A', '#2A0F24']}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.progressCard}>
          <View style={styles.vipBadge}>
            <CrownIcon size={12} color="#7A5A00" />
            <Text style={styles.vipBadgeText}>VIP HOST</Text>
          </View>

          <Text style={styles.headline}>
            You&apos;re <Text style={styles.headlineAccent}>83%</Text> of the
            way
          </Text>
          <Text style={styles.subtext}>
            Complete 1 more requirement to unlock VIP host status
          </Text>

          <View style={styles.progressMeta}>
            <Text style={styles.progressMetaText}>3 OF 4 COMPLETE</Text>
            <Text style={styles.progressMetaText}>1 left</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, {width: '83%'}]} />
          </View>
        </LinearGradient>

        <Text style={styles.sectionLabel}>YOUR LEVELS</Text>
        <View style={styles.levelsCard}>
          {LEVELS.map((level, index) => (
            <View
              key={level.id}
              style={[
                styles.levelRow,
                index < LEVELS.length - 1 && styles.levelBorder,
              ]}>
              {level.done ? (
                <View style={styles.checkWrap}>
                  <CheckIcon size={14} color="#FFFFFF" />
                </View>
              ) : (
                <View style={styles.crownWrap}>
                  <CrownIcon size={18} color="#E8B923" />
                </View>
              )}
              <View style={styles.levelCopy}>
                <Text style={styles.levelTitle}>{level.label}</Text>
                <Text style={styles.levelHours}>{level.hours}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F7F7F8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  headerBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  progressCard: {
    borderRadius: 20,
    padding: 18,
    marginTop: 4,
    marginBottom: 22,
    overflow: 'hidden',
  },
  vipBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F5C542',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 16,
  },
  vipBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#7A5A00',
    letterSpacing: 0.4,
  },
  headline: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 32,
  },
  headlineAccent: {
    color: '#F5C542',
  },
  subtext: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.78)',
  },
  progressMeta: {
    marginTop: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressMetaText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: 'rgba(255,255,255,0.75)',
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#F5C542',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: '#9CA3AF',
    marginBottom: 10,
  },
  levelsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  levelBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  checkWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  crownWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFF7D6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelCopy: {
    flex: 1,
  },
  levelTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  levelHours: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
  },
});

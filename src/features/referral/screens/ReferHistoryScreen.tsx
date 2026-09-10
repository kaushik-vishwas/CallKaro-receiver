import React from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {
  BackIcon,
  ChevronRightIcon,
  CoinIcon,
  GiftIcon,
  InfoIcon,
  LockIcon,
  UsersIcon,
} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {
  HAS_REFERRALS,
  REFERRAL_ACTIVITY,
  REFERRAL_REWARD_COINS,
  ReferralActivity,
} from '../constants/referralData';

const purple = '#9F2FF7';
const text = '#111827';
const muted = '#9CA3AF';
const bg = '#FFF8FB';

function ActivityRow({item}: {item: ReferralActivity}) {
  return (
    <Pressable style={styles.activityRow}>
      <Image source={{uri: item.avatarUrl}} style={styles.avatar} />
      <View style={styles.activityCopy}>
        <Text style={styles.activityName}>{item.name}</Text>
        <Text style={styles.activityJoined}>{item.joinedLabel}</Text>
      </View>
      <Text style={styles.activityCoins}>
        +{item.coins.toLocaleString('en-IN')} Coins
      </Text>
      <ChevronRightIcon size={18} color={muted} />
    </Pressable>
  );
}

export function ReferHistoryScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const hasReferrals = HAS_REFERRALS;
  const totalFriends = REFERRAL_ACTIVITY.length;
  const totalEarned = 28800;

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable style={styles.headerBtn} onPress={() => navigation.goBack()}>
          <BackIcon size={22} color={text} />
        </Pressable>
        <Text style={styles.headerTitle}>Refer History</Text>
        <View style={styles.secureBadge}>
          <LockIcon size={12} color="#15803D" />
          <Text style={styles.secureText}>SECURE</Text>
        </View>
      </View>

      {hasReferrals ? (
        <FlatList
          data={REFERRAL_ACTIVITY}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 28,
          }}
          ListHeaderComponent={
            <View>
              <View style={styles.statsCard}>
                <View style={styles.statCol}>
                  <Text style={styles.statLabel}>Total Referrals</Text>
                  <View style={styles.statValueRow}>
                    <UsersIcon size={18} color={purple} />
                    <Text style={styles.statValue}>{totalFriends} Friends</Text>
                  </View>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statCol}>
                  <Text style={styles.statLabel}>Total Earned</Text>
                  <View style={styles.statValueRow}>
                    <CoinIcon size={18} />
                    <Text style={[styles.statValue, {color: purple}]}>
                      {totalEarned.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.rewardBanner}>
                <Text style={styles.rewardText}>
                  Referral Reward: 1 Friend ={' '}
                  {REFERRAL_REWARD_COINS.toLocaleString('en-IN')} Coins
                </Text>
              </View>

              <View style={styles.infoBox}>
                <InfoIcon size={16} color={purple} />
                <Text style={styles.infoText}>
                  You earn {REFERRAL_REWARD_COINS.toLocaleString('en-IN')} Coins
                  for every successful user who joins Callkaro using your
                  referral code.
                </Text>
              </View>

              <View style={styles.activityHeader}>
                <Text style={styles.activityTitle}>My Referral Activity</Text>
                <Text style={styles.viewAll}>View All</Text>
              </View>
            </View>
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({item}) => <ActivityRow item={item} />}
        />
      ) : (
        <View style={[styles.emptyWrap, {paddingBottom: insets.bottom + 28}]}>
          <View style={styles.emptyIcon}>
            <GiftIcon size={48} color={purple} />
          </View>
          <Text style={styles.emptyTitle}>No Referrals Yet</Text>
          <Text style={styles.emptySub}>
            Share your referral code with friends. Earn{' '}
            {REFERRAL_REWARD_COINS.toLocaleString('en-IN')} Coins for every
            successful referral.
          </Text>
          <Pressable
            style={styles.inviteBtn}
            onPress={() =>
              (navigation as {navigate: (n: string) => void}).navigate(
                ROUTE_NAMES.REFER_AND_EARN,
              )
            }>
            <Text style={styles.inviteText}>Invite Friends +</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: bg},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
    color: text,
  },
  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginRight: 8,
  },
  secureText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDE4FF',
    paddingVertical: 16,
    marginTop: 6,
    marginBottom: 12,
  },
  statCol: {
    flex: 1,
    paddingHorizontal: 16,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: muted,
    marginBottom: 8,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: text,
  },
  rewardBanner: {
    backgroundColor: '#F3E8FF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  rewardText: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: purple,
  },
  infoBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#FCE7F3',
    borderRadius: 12,
    padding: 14,
    marginBottom: 18,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: '#6B7280',
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: text,
  },
  viewAll: {
    fontSize: 13,
    fontWeight: '700',
    color: purple,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
  },
  activityCopy: {
    flex: 1,
    minWidth: 0,
  },
  activityName: {
    fontSize: 15,
    fontWeight: '800',
    color: text,
  },
  activityJoined: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
    color: muted,
  },
  activityCoins: {
    fontSize: 13,
    fontWeight: '800',
    color: purple,
  },
  separator: {
    height: 10,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: text,
    marginBottom: 8,
  },
  emptySub: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    color: '#6B7280',
    marginBottom: 24,
  },
  inviteBtn: {
    backgroundColor: purple,
    borderRadius: 14,
    minHeight: 52,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});

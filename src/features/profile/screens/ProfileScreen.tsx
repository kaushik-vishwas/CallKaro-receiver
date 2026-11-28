import React, {useCallback, useState} from 'react';
import {ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, StatusBar, StyleSheet, Switch, Text, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import {LinearGradient} from 'expo-linear-gradient';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch, useAppSelector} from '@state/types';
import {setUser} from '@features/authentication/store/authentication.slice';
import {useResponsive, useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {
  BackIcon,
  ChevronRightIcon,
  EyeIcon,
  HeartIcon,
  MedalIcon,
  SettingsIcon,
  StarIcon,
  TransactionHistoryIcon,
  VerifiedBadgeIcon,
  WalletIcon,
} from '@shared/components/icons';
import {ProfileBadge} from '@shared/types';
import {profileService} from '../services/profile.service';
import {chatService} from '@features/chat/services/chat.service';
import {formatCoins, inrToCoins, profileColors} from '../constants/profileTheme';

function goToStack(navigation: {getParent: () => unknown}, route: string, params?: object) {
  const parent = navigation.getParent() as
    | {navigate: (name: string, params?: object) => void}
    | undefined;
  if (parent?.navigate) {
    parent.navigate(route, params);
    return;
  }
  (navigation as unknown as {navigate: (name: string, params?: object) => void}).navigate(
    route,
    params,
  );
}

function badgeStyles(tone: string) {
  if (tone === 'expert') {
    return {wrap: styles.achExpert, text: {color: profileColors.expertText}};
  }
  if (tone === 'top') {
    return {wrap: styles.achTop, text: {color: profileColors.topText}};
  }
  return {wrap: styles.achFollowers, text: {color: '#FFFFFF'}};
}

export function ProfileScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const {ms, isCompact} = useResponsive();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.authentication.user);
  const {t} = useTranslation();
  const [refreshing, setRefreshing] = useState(false);
  const [onlineBusy, setOnlineBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const next = await profileService.getProfile();
      dispatch(setUser(next));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t('profile.loadError');
      Alert.alert(t('profile.title'), message);
    }
  }, [dispatch, t]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const onToggleOnline = async (next: boolean) => {
    if (!user) {
      return;
    }
    const previous = Boolean(user.isOnline);
    dispatch(setUser({...user, isOnline: next}));
    setOnlineBusy(true);
    try {
      const updated = await profileService.setOnline(next);
      dispatch(setUser(updated));
      if (next) {
        chatService.connect().catch(() => undefined);
      }
    } catch (error) {
      dispatch(setUser({...user, isOnline: previous}));
      Alert.alert(
        t('profile.onlineStatusTitle'),
        error instanceof Error ? error.message : t('common.error'),
      );
    } finally {
      setOnlineBusy(false);
    }
  };

  const name = user?.name?.split(/\s+/)[0] || 'Receiver';
  const age = user?.age ?? '';
  const avatar = user?.avatarUrl || user?.photos?.[0] || '';
  const level = user?.level ?? 1;
  const languages = user?.languages?.length ? user.languages : [];
  const views = user?.profileViews ?? 0;
  const followersCount = user?.followers ?? 0;
  const badges: ProfileBadge[] = [
    ...(user?.badges?.filter(b => b.tone !== 'followers') || []),
    {
      id: 'followers',
      label: t('profile.followers', {
        count: followersCount.toLocaleString('en-IN'),
      }),
      tone: 'followers',
    },
  ];
  const walletBalance = user?.walletBalance ?? 0;
  const pending = user?.pendingEarnings ?? 0;
  const totalEarned = user?.totalEarned ?? 0;
  const hoursDone = Number(user?.hoursDone ?? user?.totalHours ?? 0);
  const hoursTarget = Number(user?.hoursTarget ?? 168);
  const hoursDoneLabel = hoursDone.toFixed(2);
  const hoursTargetLabel = Number.isInteger(hoursTarget)
    ? String(hoursTarget)
    : hoursTarget.toFixed(2);
  const progressPct = user?.levelProgressPct ?? 0;
  const isOnline = Boolean(user?.isOnline);

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable
          style={styles.headerBtn}
          onPress={() =>
            (navigation as {navigate: (n: string) => void}).navigate(
              ROUTE_NAMES.DASHBOARD_TAB,
            )
          }
          hitSlop={8}>
          <BackIcon size={24} color={profileColors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{t('profile.title')}</Text>
        <Pressable
          style={styles.headerBtn}
          hitSlop={8}
          onPress={() => goToStack(navigation, ROUTE_NAMES.SETTINGS)}>
          <SettingsIcon size={22} color={profileColors.text} />
        </Pressable>
      </View>

      {!user ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={profileColors.primary} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{
            paddingHorizontal: isCompact ? 14 : ms(16),
            paddingBottom: isCompact ? 20 : 28,
          }}>
          <View style={styles.identity}>
            {avatar ? (
              <Image source={{uri: avatar}} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarLetter}>{name.charAt(0).toUpperCase()}</Text>
              </View>
            )}

            <View style={styles.nameRow}>
              <Text style={styles.name}>{name}{age ? ` ${age}` : ''}</Text>
              <View style={styles.verifiedBadge}>
                <VerifiedBadgeIcon size={23} />
              </View>
            </View>

            <View style={styles.levelPill}>
              <MedalIcon size={14} color="#D49A25" />
              <Text style={styles.levelPillText}>{t('profile.levelReceiver', {level})}</Text>
            </View>

            <View style={styles.infoRow}>
              <Pressable style={styles.languagePill} onPress={() => goToStack(navigation, ROUTE_NAMES.CHANGE_LANGUAGE)}>
                {languages.length ? languages.map((lang, index) => (
                  <React.Fragment key={lang}>
                    {index > 0 ? <View style={styles.languageDivider} /> : null}
                    <Text style={styles.languageText}>{lang}</Text>
                  </React.Fragment>
                )) : <Text style={styles.languageText}>—</Text>}
              </Pressable>
              <View style={styles.viewsPill}>
                <EyeIcon size={13} color="#28242A" />
                <Text style={styles.viewsText}>{views.toLocaleString('en-IN')} views</Text>
              </View>
            </View>

            <View style={styles.badgeRow}>
              {badges.map(badge => {
                const tone = badgeStyles(badge.tone);
                return (
                  <View key={badge.id} style={[styles.achBadge, tone.wrap]}>
                    {badge.tone === 'expert' ? <StarIcon size={11} color={profileColors.expertText} /> : null}
                    {badge.tone === 'top' ? <View style={styles.topDot}><Text style={styles.topDotText}>✓</Text></View> : null}
                    {badge.tone === 'followers' ? <HeartIcon size={11} color="#FFFFFF" /> : null}
                    <Text style={[styles.achText, tone.text]}>{badge.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.onlineCard}>
            <View style={styles.onlineLeft}>
              <View
                style={[
                  styles.onlineDot,
                  !isOnline && {backgroundColor: '#9CA3AF'},
                ]}
              />
              <Text style={styles.onlineLabel}>
                {isOnline ? t('profile.online') : t('profile.offline')}
              </Text>
            </View>
            {onlineBusy ? (
              <ActivityIndicator
                color={isOnline ? '#22C55E' : '#9CA3AF'}
              />
            ) : (
              <Switch
                value={isOnline}
                onValueChange={onToggleOnline}
                trackColor={{false: '#9CA3AF', true: '#22C55E'}}
                thumbColor={profileColors.white}
              />
            )}
          </View>

          <Text style={styles.sectionLabel}>{t('profile.earnings')}</Text>
          <LinearGradient
            colors={[...profileColors.walletGradient]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={styles.walletCard}>
            <Text style={styles.walletLabel}>{t('profile.walletBalance')}</Text>
            <Text style={styles.walletAmount}>
              {formatCoins(inrToCoins(walletBalance))}
            </Text>
            <View style={styles.walletLine} />
            <View style={styles.walletFooter}>
              <View style={styles.walletStat}>
                <Text style={styles.walletStatLabel}>
                  {t('profile.pendingLabel')}
                </Text>
                <Text style={styles.walletStatValue}>
                  {formatCoins(inrToCoins(pending))}
                </Text>
              </View>
              <View style={[styles.walletStat, styles.walletStatRight]}>
                <Text style={styles.walletStatLabel}>
                  {t('profile.totalEarnedLabel')}
                </Text>
                <Text style={styles.walletStatValue}>
                  {formatCoins(inrToCoins(totalEarned))}
                </Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.actionRow}>
            <Pressable
              style={styles.outlineBtn}
              onPress={() => goToStack(navigation, ROUTE_NAMES.WITHDRAW)}>
              <WalletIcon size={20} color="#29272B" />
              <Text style={styles.outlineText}>{t('profile.withdraw')}</Text>
            </Pressable>
            <Pressable
              style={styles.outlineBtn}
              onPress={() =>
                (navigation as {navigate: (n: string) => void}).navigate(
                  ROUTE_NAMES.EARNINGS_TAB,
                )
              }>
              <TransactionHistoryIcon size={20} color="#29272B" />
              <Text style={styles.outlineText}>{t('profile.transactions')}</Text>
            </Pressable>
          </View>

          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <View style={styles.progressTitleRow}>
                <View style={styles.progressMedalWrap}>
                  <View style={styles.progressMedalInner}>
                    <MedalIcon size={16} color="#D49A25" />
                  </View>
                </View>
                <Text style={styles.progressTitle}>
                  {t('profile.levelProgress', {level})}
                </Text>
              </View>
              <Text style={styles.progressPct}>
                {t('profile.pctDone', {pct: progressPct})}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, {width: `${progressPct}%`}]}
              />
            </View>
            <Text style={styles.progressHours}>
              {t('profile.hoursCompleted', {
                done: hoursDoneLabel,
                target: hoursTargetLabel,
              })}
            </Text>
          </View>

          <Pressable
            style={styles.leaderboardCard}
            onPress={() =>
              (navigation as {navigate: (n: string) => void}).navigate(
                ROUTE_NAMES.LEADERBOARD,
              )
            }>
            <View>
              <Text style={styles.leaderboardTitle}>
                {t('profile.leaderboard')}
              </Text>
              <Text style={styles.leaderboardSub}>
                {t('profile.leaderboardSub')}
              </Text>
            </View>
            <ChevronRightIcon size={18} color={profileColors.primary} />
          </Pressable>

          <Pressable
            onPress={() => goToStack(navigation, ROUTE_NAMES.EDIT_PROFILE)}
            style={styles.editWrap}>
            <LinearGradient
              colors={[...profileColors.gradient]}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={styles.editBtn}>
              <Text style={styles.editBtnText}>{t('profile.editProfile')}</Text>
            </LinearGradient>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#FFFFFF'},
  loadingWrap: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  header: {height: 51, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 13},
  headerBtn: {width: 40, height: 40, alignItems: 'center', justifyContent: 'center'},
  headerTitle: {fontSize: 18, lineHeight: 22, fontWeight: '800', color: '#242124'},
  identity: {alignItems: 'center', marginTop: 28, marginBottom: 25},
  avatar: {width: 104, height: 104, borderRadius: 52, backgroundColor: '#ECECEC'},
  avatarFallback: {alignItems: 'center', justifyContent: 'center', backgroundColor: profileColors.primary},
  avatarLetter: {color: profileColors.white, fontSize: 38, fontWeight: '800'},
  nameRow: {flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18},
  verifiedBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {fontSize: 27, lineHeight: 32, fontWeight: '800', color: '#202024'},
  levelPill: {height: 26, flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1, borderColor: '#E3B848', backgroundColor: '#FFF9E9'},
  levelPillText: {fontSize: 12, lineHeight: 15, fontWeight: '700', color: '#C68B20'},
  infoRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 9},
  languagePill: {minHeight: 25, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, borderRadius: 14, borderWidth: 1.2, borderColor: '#C8952A'},
  languageText: {fontSize: 11.5, lineHeight: 15, fontWeight: '600', color: '#BC7E12'},
  languageDivider: {width: 1, height: 13, backgroundColor: '#C8952A', marginHorizontal: 7},
  viewsPill: {minHeight: 25, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1.2, borderColor: '#28242A'},
  viewsText: {fontSize: 11.5, lineHeight: 15, fontWeight: '600', color: '#28242A'},
  badgeRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 11},
  achBadge: {minHeight: 25, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1},
  achExpert: {backgroundColor: '#E8C15D', borderColor: '#C79628'},
  achTop: {backgroundColor: '#F1FFF6', borderColor: '#159D52'},
  achFollowers: {backgroundColor: '#FF3D84', borderColor: '#FF3D84'},
  achText: {fontSize: 11, lineHeight: 14, fontWeight: '700'},
  topDot: {width: 13, height: 13, borderRadius: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: '#159D52'},
  topDotText: {color: '#FFFFFF', fontSize: 8, fontWeight: '900'},
  onlineCard: {height: 64, backgroundColor: '#FFFFFF', borderRadius: 9, borderWidth: 1, borderColor: '#BEBEBE', paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 27},
  onlineLeft: {flexDirection: 'row', alignItems: 'center', gap: 12},
  onlineDot: {width: 13, height: 13, borderRadius: 7, backgroundColor: '#08A72A'},
  onlineLabel: {color: '#29272B', fontSize: 15, fontWeight: '700'},
  sectionLabel: {fontSize: 22, lineHeight: 27, fontWeight: '800', color: '#29272B', marginLeft: 8, marginBottom: 18},
  walletCard: {minHeight: 223, borderRadius: 25, paddingHorizontal: 26, paddingTop: 25, paddingBottom: 19, marginBottom: 18, shadowColor: '#9B2AE9', shadowOpacity: 0.17, shadowRadius: 9, shadowOffset: {width: 0, height: 5}, elevation: 5},
  walletLabel: {color: 'rgba(255,255,255,0.72)', fontSize: 13, lineHeight: 16, fontWeight: '600', letterSpacing: 1.05},
  walletAmount: {marginTop: 10, color: '#FFFFFF', fontSize: 38, lineHeight: 45, fontWeight: '800'},
  walletLine: {height: 1, backgroundColor: 'rgba(255,255,255,0.18)', marginTop: 24, marginBottom: 18},
  walletFooter: {flexDirection: 'row', justifyContent: 'space-between'},
  walletStat: {width: '48%'},
  walletStatRight: {alignItems: 'flex-end'},
  walletStatLabel: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  walletStatValue: {
    marginTop: 5,
    color: '#FFFFFF',
    fontSize: 19,
    lineHeight: 23,
    fontWeight: '800',
  },
  actionRow: {flexDirection: 'row', gap: 17, marginBottom: 41},
  outlineBtn: {flex: 1, height: 55, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1.3, borderColor: '#C34EFF'},
  outlineText: {fontSize: 17, lineHeight: 21, fontWeight: '700', color: '#29272B'},
  progressCard: {backgroundColor: '#FFFDF8', borderRadius: 24, borderWidth: 1, borderColor: '#F0E6D2', paddingHorizontal: 25, paddingVertical: 25, marginBottom: 18},
  progressHeader: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 17},
  progressTitleRow: {flexDirection: 'row', alignItems: 'center', gap: 10},
  progressMedalWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3E0B5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressMedalInner: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTitle: {fontSize: 21, lineHeight: 26, fontWeight: '800', color: '#2D2A2B'},
  progressPct: {fontSize: 14, lineHeight: 18, fontWeight: '800', color: '#D47B27'},
  progressTrack: {height: 8, borderRadius: 999, backgroundColor: '#F0F0ED', overflow: 'hidden'},
  progressFill: {height: '100%', borderRadius: 999, backgroundColor: '#F0B429'},
  progressHours: {marginTop: 14, fontSize: 15, lineHeight: 20, color: '#353234', fontWeight: '500'},
  leaderboardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF0F5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFD0E0',
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 28,
  },
  leaderboardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#29272B',
    marginBottom: 4,
  },
  leaderboardSub: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
  editWrap: {height: 65, borderRadius: 15, overflow: 'hidden', marginHorizontal: 13},
  editBtn: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  editBtnText: {color: '#FFFFFF', fontSize: 17, lineHeight: 21, fontWeight: '800'},
});

export default ProfileScreen;

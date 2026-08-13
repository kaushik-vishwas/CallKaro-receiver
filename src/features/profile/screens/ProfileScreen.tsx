import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useAppDispatch, useAppSelector} from '@state/types';
import {setUser} from '@features/authentication/store/authentication.slice';
import {useResponsive, useScreenInsets} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {
  ArrowDownIcon,
  BackIcon,
  EyeIcon,
  HeartIcon,
  LanguageIcon,
  MedalIcon,
  SettingsIcon,
  StarIcon,
  TransferIcon,
  TrophyIcon,
  VerifiedBadgeIcon,
} from '@shared/components/icons';
import {ProfileBadge} from '@shared/types';
import {profileService} from '../services/profile.service';
import {chatService} from '@features/chat/services/chat.service';
import {formatInr, profileColors} from '../constants/profileTheme';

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
  return {wrap: styles.achFollowers, text: {color: profileColors.followersText}};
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
                <Text style={styles.avatarLetter}>
                  {name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.nameRow}>
              <Text style={styles.name}>
                {name}
                {age ? ` ${age}` : ''}
              </Text>
              <VerifiedBadgeIcon size={22} />
            </View>
            <View style={styles.levelPill}>
              <Text style={styles.levelPillText}>
                {t('profile.levelReceiver', {level})}
              </Text>
            </View>

            {languages.length ? (
              <View style={styles.langRow}>
                {languages.map(lang => (
                  <View key={lang} style={styles.langChip}>
                    <Text style={styles.langText}>{lang}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            <Pressable
              style={styles.translatorRow}
              onPress={() => goToStack(navigation, ROUTE_NAMES.CHANGE_LANGUAGE)}>
              <LanguageIcon size={16} color={profileColors.primary} />
              <Text style={styles.translatorText}>
                {t('settings.languageTranslator')}
              </Text>
            </Pressable>

            <View style={styles.viewsRow}>
              <EyeIcon size={14} color={profileColors.textSecondary} />
              <Text style={styles.viewsText}>
                {t('profile.views', {
                  count: views.toLocaleString('en-IN'),
                })}
              </Text>
            </View>

            <View style={styles.badgeRow}>
              {badges.map(badge => {
                const tone = badgeStyles(badge.tone);
                return (
                  <View key={badge.id} style={[styles.achBadge, tone.wrap]}>
                    {badge.tone === 'expert' ? (
                      <StarIcon size={12} color={profileColors.expertText} />
                    ) : null}
                    {badge.tone === 'followers' ? (
                      <HeartIcon size={12} color={profileColors.followersText} />
                    ) : null}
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
              <Text style={styles.onlineLabel}>{t('profile.online')}</Text>
            </View>
            {onlineBusy ? (
              <ActivityIndicator color="#22C55E" />
            ) : (
              <Switch
                value={isOnline}
                onValueChange={onToggleOnline}
                trackColor={{false: '#4B5563', true: '#22C55E'}}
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
            <Text style={styles.walletAmount}>{formatInr(walletBalance)}</Text>
            <View style={styles.walletFooter}>
              <Text style={styles.walletMeta}>
                {t('profile.pending', {amount: formatInr(pending)})}
              </Text>
              <Text style={styles.walletMeta}>
                {t('profile.totalEarned', {amount: formatInr(totalEarned)})}
              </Text>
            </View>
          </LinearGradient>

          <View style={styles.actionRow}>
            <Pressable
              style={styles.outlineBtn}
              onPress={() => goToStack(navigation, ROUTE_NAMES.WITHDRAW)}>
              <ArrowDownIcon size={16} color={profileColors.primary} />
              <Text style={styles.outlineText}>{t('profile.withdraw')}</Text>
            </Pressable>
            <Pressable
              style={styles.outlineBtn}
              onPress={() =>
                (navigation as {navigate: (n: string) => void}).navigate(
                  ROUTE_NAMES.EARNINGS_TAB,
                )
              }>
              <TransferIcon size={16} color={profileColors.primary} />
              <Text style={styles.outlineText}>{t('profile.transactions')}</Text>
            </Pressable>
          </View>

          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <View style={styles.progressTitleRow}>
                <MedalIcon size={18} color={profileColors.primary} />
                <Text style={styles.progressTitle}>
                  {t('profile.levelProgress', {level})}
                </Text>
              </View>
              <Text style={styles.progressPct}>
                {t('profile.pctDone', {pct: progressPct})}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <LinearGradient
                colors={[...profileColors.gradient]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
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
            onPress={() => goToStack(navigation, ROUTE_NAMES.LEADERBOARD)}
            style={styles.leaderboardCard}>
            <View style={styles.leaderboardLeft}>
              <View style={styles.leaderboardIcon}>
                <TrophyIcon size={20} color={profileColors.primary} />
              </View>
              <View style={styles.leaderboardCopy}>
                <Text style={styles.leaderboardTitle}>
                  {t('profile.leaderboard')}
                </Text>
                <Text style={styles.leaderboardSub}>
                  {t('profile.leaderboardSub')}
                </Text>
              </View>
            </View>
            <Text style={styles.leaderboardChevron}>→</Text>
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
  root: {
    flex: 1,
    backgroundColor: profileColors.background,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: profileColors.text,
  },
  identity: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: profileColors.border,
    borderWidth: 2,
    borderColor: profileColors.border,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: profileColors.primary,
  },
  avatarLetter: {
    color: profileColors.white,
    fontSize: 36,
    fontWeight: '800',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: profileColors.text,
  },
  levelPill: {
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: profileColors.goldBorder,
    backgroundColor: profileColors.goldSoft,
  },
  levelPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: profileColors.gold,
  },
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  langChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: profileColors.langChipBg,
    borderWidth: 1,
    borderColor: profileColors.border,
  },
  langText: {
    fontSize: 12,
    fontWeight: '600',
    color: profileColors.textSecondary,
  },
  translatorRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F5F3FF',
  },
  translatorText: {
    fontSize: 13,
    fontWeight: '700',
    color: profileColors.primary,
  },
  viewsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  viewsText: {
    fontSize: 13,
    color: profileColors.textSecondary,
    fontWeight: '600',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  achBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  achExpert: {
    backgroundColor: profileColors.expertBg,
    borderColor: profileColors.expertText,
  },
  achTop: {
    backgroundColor: profileColors.topBg,
    borderColor: profileColors.topText,
  },
  achFollowers: {
    backgroundColor: profileColors.followersBg,
    borderColor: profileColors.followersText,
  },
  achText: {
    fontSize: 12,
    fontWeight: '700',
  },
  onlineCard: {
    backgroundColor: profileColors.onlineCard,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  onlineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22C55E',
  },
  onlineLabel: {
    color: profileColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: profileColors.text,
    marginBottom: 10,
  },
  walletCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
  },
  walletLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  walletAmount: {
    marginTop: 8,
    color: profileColors.white,
    fontSize: 36,
    fontWeight: '800',
  },
  walletFooter: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  walletMeta: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: profileColors.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: profileColors.border,
    paddingVertical: 14,
  },
  outlineText: {
    fontSize: 14,
    fontWeight: '700',
    color: profileColors.text,
  },
  progressCard: {
    backgroundColor: profileColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: profileColors.border,
    padding: 16,
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: profileColors.text,
  },
  progressPct: {
    fontSize: 13,
    fontWeight: '800',
    color: profileColors.progressOrange,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: profileColors.progressTrack,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  progressHours: {
    marginTop: 10,
    fontSize: 12,
    color: profileColors.textSecondary,
    fontWeight: '500',
  },
  leaderboardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: profileColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: profileColors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 20,
  },
  leaderboardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  leaderboardIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFE4F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leaderboardCopy: {
    flex: 1,
  },
  leaderboardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: profileColors.text,
  },
  leaderboardSub: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
    color: profileColors.textSecondary,
  },
  leaderboardChevron: {
    fontSize: 18,
    fontWeight: '700',
    color: profileColors.primary,
    marginLeft: 8,
  },
  editWrap: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  editBtn: {
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  editBtnText: {
    color: profileColors.white,
    fontSize: 16,
    fontWeight: '800',
  },
});

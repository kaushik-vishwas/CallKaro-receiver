import React, {useState} from 'react';
import {Linking, Modal, Pressable, ScrollView, Share, StatusBar, StyleSheet, Text, TextInput, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import * as Clipboard from 'expo-clipboard';
import {useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {
  BackIcon,
  CloseIcon,
  CoinIcon,
  CopyIcon,
  GiftIcon,
  LockIcon,
  ShareIcon,
} from '@shared/components/icons';
import {useScreenInsets} from '@shared/hooks';
import {
  REFERRAL_CODE,
  REFERRAL_REWARD_COINS,
} from '../constants/referralData';

const purple = '#9F2FF7';
const pink = '#FF2D78';
const text = '#111827';
const muted = '#9CA3AF';
const bg = '#FFF8FB';

type TabKey = 'refer' | 'earn';

export function ReferAndEarnScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const [tab, setTab] = useState<TabKey>('refer');
  const [codeInput, setCodeInput] = useState('');
  const [successOpen, setSuccessOpen] = useState(false);

  const onCopy = async () => {
    try {
      await Clipboard.setStringAsync(REFERRAL_CODE);
      Alert.alert('Copied', 'Referral code copied to clipboard.');
    } catch {
      Alert.alert('Copy failed', REFERRAL_CODE);
    }
  };

  const onShare = async () => {
    try {
      await Share.share({
        message: `Join Callkaro with my referral code ${REFERRAL_CODE} and get ${REFERRAL_REWARD_COINS} coins!`,
      });
    } catch {
      // ignore
    }
  };

  const onWhatsApp = () => {
    const message = encodeURIComponent(
      `Join Callkaro with my referral code ${REFERRAL_CODE} and get ${REFERRAL_REWARD_COINS} coins!`,
    );
    Linking.openURL(`https://wa.me/?text=${message}`).catch(() =>
      Alert.alert('WhatsApp', 'Could not open WhatsApp.'),
    );
  };

  const onTwitter = () => {
    const message = encodeURIComponent(
      `Join Callkaro with my referral code ${REFERRAL_CODE}!`,
    );
    Linking.openURL(`https://twitter.com/intent/tweet?text=${message}`).catch(
      () => Alert.alert('Share', 'Could not open X.'),
    );
  };

  const onSubmitCode = () => {
    if (!codeInput.trim()) {
      Alert.alert('Referral code', 'Please enter a referral code.');
      return;
    }
    setSuccessOpen(true);
  };

  return (
    <View style={[styles.root, {paddingTop: insets.top}]}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable style={styles.headerBtn} onPress={() => navigation.goBack()}>
          <BackIcon size={22} color={text} />
        </Pressable>
        <Text style={styles.headerTitle}>Invite Now</Text>
        <View style={styles.secureBadge}>
          <LockIcon size={12} color="#15803D" />
          <Text style={styles.secureText}>SECURE</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 28,
        }}>
        <View style={styles.tabs}>
          <Pressable
            style={[styles.tab, tab === 'refer' && styles.tabActive]}
            onPress={() => setTab('refer')}>
            <Text style={[styles.tabText, tab === 'refer' && styles.tabTextActive]}>
              Refer
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, tab === 'earn' && styles.tabActive]}
            onPress={() => setTab('earn')}>
            <Text style={[styles.tabText, tab === 'earn' && styles.tabTextActive]}>
              Earn
            </Text>
          </Pressable>
        </View>

        <View style={styles.heroIcon}>
          <GiftIcon size={56} color={purple} />
        </View>

        {tab === 'refer' ? (
          <>
            <Text style={styles.headline}>Share Callkaro with Friends</Text>
            <Text style={styles.subtext}>
              Invite Friends & Earn{' '}
              <Text style={styles.coinsHighlight}>
                {REFERRAL_REWARD_COINS} Coins
              </Text>
              . Your friend also gets {REFERRAL_REWARD_COINS} coins after their
              first recharge.
            </Text>

            <Text style={styles.fieldLabel}>Referral Code</Text>
            <View style={styles.codeRow}>
              <Text style={styles.codeText} numberOfLines={1}>
                {REFERRAL_CODE}
              </Text>
              <Pressable style={styles.copyBtn} onPress={onCopy}>
                <CopyIcon size={14} color="#FFFFFF" />
                <Text style={styles.copyText}>Copy</Text>
              </Pressable>
            </View>

            <Text style={styles.shareVia}>Share via</Text>
            <View style={styles.shareRow}>
              <Pressable style={styles.shareBtn} onPress={onWhatsApp}>
                <Text style={styles.shareEmoji}>WhatsApp</Text>
              </Pressable>
              <Pressable style={styles.shareBtn} onPress={onTwitter}>
                <Text style={styles.shareEmoji}>X</Text>
              </Pressable>
              <Pressable style={styles.shareBtn} onPress={onShare}>
                <ShareIcon size={18} color={purple} />
              </Pressable>
            </View>

            <Pressable
              style={styles.historyLink}
              onPress={() =>
                (navigation as {navigate: (n: string) => void}).navigate(
                  ROUTE_NAMES.REFER_HISTORY,
                )
              }>
              <Text style={styles.historyLinkText}>View Refer History →</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.headline}>Enter Referral Code</Text>
            <Text style={styles.subtext}>
              and get {REFERRAL_REWARD_COINS} coins after their first recharge.
            </Text>

            <TextInput
              value={codeInput}
              onChangeText={setCodeInput}
              placeholder="Enter Referral code"
              placeholderTextColor={muted}
              autoCapitalize="none"
              style={styles.input}
            />

            <Pressable style={styles.submitBtn} onPress={onSubmitCode}>
              <Text style={styles.submitText}>Submit</Text>
            </Pressable>
          </>
        )}
      </ScrollView>

      <Modal
        visible={successOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccessOpen(false)}>
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setSuccessOpen(false)}
          />
          <View style={styles.modalCard}>
            <Pressable
              style={styles.modalClose}
              onPress={() => setSuccessOpen(false)}>
              <CloseIcon size={16} color={text} />
            </Pressable>
            <View style={styles.modalCoins}>
              <CoinIcon size={48} />
              <View style={styles.modalCoinOffset}>
                <CoinIcon size={40} />
              </View>
            </View>
            <Text style={styles.modalAmount}>{REFERRAL_REWARD_COINS} coins</Text>
            <Text style={styles.modalSub}>have been added to your account</Text>
            <Pressable
              style={styles.submitBtn}
              onPress={() => {
                setSuccessOpen(false);
                navigation.goBack();
              }}>
              <Text style={styles.submitText}>Start Calling</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    gap: 4,
    marginTop: 8,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#EDE4FF',
  },
  tab: {
    flex: 1,
    minHeight: 42,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: purple,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '700',
    color: purple,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  heroIcon: {
    alignSelf: 'center',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  headline: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
    color: text,
    marginBottom: 10,
  },
  subtext: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 22,
  },
  coinsHighlight: {
    color: pink,
    fontWeight: '800',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: muted,
    marginBottom: 8,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
    marginBottom: 22,
  },
  codeText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: text,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: purple,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  copyText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  shareVia: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: '#6B7280',
    marginBottom: 12,
  },
  shareRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
  },
  shareBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDE4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareEmoji: {
    fontSize: 11,
    fontWeight: '800',
    color: purple,
  },
  historyLink: {
    marginTop: 24,
    alignItems: 'center',
  },
  historyLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: purple,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#DDD6FE',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    minHeight: 54,
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: '600',
    color: text,
    marginBottom: 18,
  },
  submitBtn: {
    backgroundColor: purple,
    borderRadius: 14,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(17,24,39,0.45)',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    zIndex: 2,
  },
  modalClose: {
    alignSelf: 'flex-end',
    padding: 4,
  },
  modalCoins: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  modalCoinOffset: {
    marginLeft: -16,
  },
  modalAmount: {
    fontSize: 28,
    fontWeight: '800',
    color: '#B45309',
  },
  modalSub: {
    marginTop: 4,
    marginBottom: 20,
    fontSize: 14,
    fontWeight: '500',
    color: text,
  },
});

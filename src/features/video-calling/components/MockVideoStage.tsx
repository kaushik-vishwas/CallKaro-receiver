import React, {useState} from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import Svg, {Path, Rect} from 'react-native-svg';
import {Ionicons} from '@expo/vector-icons';
import {
  ChartIcon,
  ChevronDownIcon,
  CloseIcon,
  CoinIcon,
  MicIcon,
  MoreVerticalIcon,
  ShieldIcon,
} from '@shared/components/icons';
import type {CallParticipant} from '../types/videoCalling.types';

const REPORT_REASONS = [
  'Spam',
  'Fake profile',
  'Inappropriate content',
  'Harassment',
  'Other',
] as const;

type ReportReason = (typeof REPORT_REASONS)[number];

type MockVideoStageProps = {
  remoteName: string;
  remoteAvatar?: string;
  caller?: CallParticipant;
  timerLabel?: string;
  earningsInr?: number;
  muted?: boolean;
  cameraFlipped?: boolean;
  connected?: boolean;
  statusLabel?: string;
  bottomInset?: number;
  onToggleMute?: () => void;
  onFlipCamera?: () => void;
  onEnd?: () => void;
  liveVideoBehind?: boolean;
  onSubmitReport?: (reason: string, details: string) => Promise<void>;
};

function formatFallback(name: string) {
  return (name || '?').trim().charAt(0).toUpperCase();
}

function MicOffIcon({size = 26}: {size?: number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={9} y={3} width={6} height={11} rx={3} stroke="#FFFFFF" strokeWidth={1.8} />
      <Path
        d="M6 11A6 6 0 0 0 18 11"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path d="M12 17V21" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" />
      <Path
        d="M4 4L20 20"
        stroke="#FFFFFF"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function FlipCamIcon({size = 26}: {size?: number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 7H4.5C3.67 7 3 7.67 3 8.5V17.5C3 18.33 3.67 19 4.5 19H15.5C16.33 19 17 18.33 17 17.5V14"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M17 17H19.5C20.33 17 21 16.33 21 15.5V6.5C21 5.67 20.33 5 19.5 5H8.5C7.67 5 7 5.67 7 6.5V10"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M7 4V10H13"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M17 20V14H11"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function EndCallIcon({size = 26}: {size?: number}) {
  return (
    <View style={{transform: [{rotate: '135deg'}]}}>
      <Ionicons name="call-outline" size={size} color="#FFFFFF" />
    </View>
  );
}

/**
 * Mock "video" surface — no camera.
 * Chrome matches Figma receiver in-call: timer, PiP, live earnings, mute + flip.
 */
export function MockVideoStage({
  remoteName,
  remoteAvatar,
  caller,
  timerLabel,
  earningsInr = 0,
  muted = false,
  cameraFlipped = false,
  connected = false,
  statusLabel,
  bottomInset = 24,
  onToggleMute,
  onFlipCamera,
  onEnd,
  liveVideoBehind = false,
  onSubmitReport,
}: MockVideoStageProps): React.JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reasonOpen, setReasonOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [issue, setIssue] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const earningsLabel = `₹${Math.max(0, earningsInr).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  const profile = caller || {
    name: remoteName,
    avatarUrl: remoteAvatar,
  };

  const openReport = () => {
    setMenuOpen(false);
    setReason(null);
    setIssue('');
    setReasonOpen(false);
    setReportOpen(true);
  };

  const openProfile = () => {
    setMenuOpen(false);
    setProfileOpen(true);
  };

  const submitReport = async () => {
    if (!reason || reportBusy || !onSubmitReport) {
      return;
    }
    setReportBusy(true);
    try {
      await onSubmitReport(reason, issue.trim());
      setReportOpen(false);
      setReasonOpen(false);
      setIssue('');
      setReason(null);
      setReportSuccess(true);
      setTimeout(() => setReportSuccess(false), 2800);
    } catch {
      // Parent shows alert
    } finally {
      setReportBusy(false);
    }
  };

  return (
    <View
      style={[styles.root, liveVideoBehind && styles.rootLive]}
      pointerEvents={liveVideoBehind ? 'box-none' : 'auto'}>
      {liveVideoBehind ? (
        <View style={styles.remote} pointerEvents="none" />
      ) : remoteAvatar ? (
        <ImageBackground
          source={{uri: remoteAvatar}}
          style={styles.remote}
          blurRadius={connected ? 0 : 8}>
          <LinearGradient
            colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.55)']}
            style={StyleSheet.absoluteFill}
          />
        </ImageBackground>
      ) : (
        <LinearGradient colors={['#1F2937', '#111827']} style={styles.remote}>
          <View style={styles.fallbackAvatar}>
            <Text style={styles.fallbackLetter}>
              {formatFallback(remoteName)}
            </Text>
          </View>
        </LinearGradient>
      )}

      {timerLabel ? (
        <View style={styles.timerPill}>
          <Text style={styles.timerText}>{timerLabel}</Text>
        </View>
      ) : statusLabel ? (
        <View style={styles.timerPill}>
          <Text style={styles.timerText}>{statusLabel}</Text>
        </View>
      ) : null}

      <Pressable
        style={styles.moreBtn}
        hitSlop={8}
        onPress={() => setMenuOpen(prev => !prev)}>
        <MoreVerticalIcon size={22} color="#FFFFFF" />
      </Pressable>

      {menuOpen ? (
        <>
          <Pressable
            style={styles.menuBackdrop}
            onPress={() => setMenuOpen(false)}
          />
          <View style={styles.menu}>
            <Pressable style={styles.menuItem} onPress={openProfile}>
              <Text style={styles.menuText}>View profile</Text>
            </Pressable>
            <View style={styles.menuLine} />
            <Pressable style={styles.menuItem} onPress={openReport}>
              <Text style={styles.menuText}>Report user</Text>
            </Pressable>
          </View>
        </>
      ) : null}

      {reportSuccess ? (
        <View style={styles.successToast}>
          <View style={styles.successIcon}>
            <ShieldIcon size={20} color="#FFFFFF" />
          </View>
          <View style={{flex: 1}}>
            <Text style={styles.successTitle}>Report submitted</Text>
            <Text style={styles.successSub}>
              Thanks — our team will review this user.
            </Text>
          </View>
        </View>
      ) : null}

      {/* Real self/remote PiP is rendered above this HUD by StreamPipLayout. */}
      {!liveVideoBehind ? (
        <View style={styles.selfPip}>
          <LinearGradient
            colors={
              cameraFlipped
                ? ['#7C3AED', '#4C1D95']
                : ['#3B82F6', '#1E3A8A']
            }
            style={styles.selfFill}>
            <Text style={styles.selfLabel}>You</Text>
            <Text style={styles.selfCam}>
              {cameraFlipped ? 'Back' : 'Front'}
            </Text>
          </LinearGradient>
        </View>
      ) : null}

      <View style={[styles.bottomPanel, {paddingBottom: Math.max(bottomInset, 16)}]}>
        {connected ? (
          <View style={styles.earningsPill}>
            <View style={{flex: 1}}>
              <Text style={styles.earningsCaption}>Live earnings - this call</Text>
              <View style={styles.earningsRow}>
                <CoinIcon size={18} />
                <Text style={styles.earningsValue}>{earningsLabel}</Text>
              </View>
            </View>
            <ChartIcon size={22} color="#22C55E" />
          </View>
        ) : null}

        <View style={styles.controls}>
          <Pressable
            style={[styles.ctrl, muted && styles.ctrlActive]}
            onPress={onToggleMute}>
            {muted ? <MicOffIcon /> : <MicIcon size={26} color="#FFFFFF" />}
          </Pressable>
          <Pressable style={styles.ctrl} onPress={onFlipCamera}>
            <FlipCamIcon />
          </Pressable>
          <Pressable style={[styles.ctrl, styles.endCtrl]} onPress={onEnd}>
            <EndCallIcon />
          </Pressable>
        </View>
      </View>

      <Modal
        visible={profileOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileOpen(false)}>
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setProfileOpen(false)}
          />
          <View style={styles.profileCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Caller profile</Text>
              <Pressable hitSlop={8} onPress={() => setProfileOpen(false)}>
                <CloseIcon size={18} color="#111827" />
              </Pressable>
            </View>
            {profile.avatarUrl ? (
              <Image source={{uri: profile.avatarUrl}} style={styles.profileAvatar} />
            ) : (
              <View style={[styles.profileAvatar, styles.profileAvatarFallback]}>
                <Text style={styles.profileAvatarLetter}>
                  {formatFallback(profile.name)}
                </Text>
              </View>
            )}
            <Text style={styles.profileName}>{profile.name || 'Caller'}</Text>
            {profile.isVip ? (
              <View style={styles.vipBadge}>
                <Text style={styles.vipText}>VIP</Text>
              </View>
            ) : null}
            <Text style={styles.profileMeta}>
              {[
                profile.age != null ? `${profile.age} yrs` : null,
                profile.city || null,
              ]
                .filter(Boolean)
                .join(' · ') || 'No extra details'}
            </Text>
          </View>
        </View>
      </Modal>

      <Modal
        visible={reportOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setReportOpen(false)}>
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setReportOpen(false)}
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report User</Text>
              <Pressable
                hitSlop={8}
                onPress={() => {
                  setReportOpen(false);
                  setReasonOpen(false);
                }}>
                <CloseIcon size={18} color="#111827" />
              </Pressable>
            </View>

            <Text style={styles.fieldLabel}>
              Why are you reporting this user? *
            </Text>
            <Pressable
              style={styles.selectBox}
              onPress={() => setReasonOpen(prev => !prev)}>
              <Text
                style={[
                  styles.selectValue,
                  reason ? {color: '#EF4444'} : {color: '#9CA3AF'},
                ]}>
                {reason ?? 'Select a reason'}
              </Text>
              <ChevronDownIcon size={18} color="#9CA3AF" />
            </Pressable>

            {reasonOpen ? (
              <View style={styles.reasonList}>
                {REPORT_REASONS.map((item, index) => {
                  const selected = item === reason;
                  return (
                    <Pressable
                      key={item}
                      style={[
                        styles.reasonItem,
                        index < REPORT_REASONS.length - 1 && styles.reasonBorder,
                      ]}
                      onPress={() => {
                        setReason(item);
                        setReasonOpen(false);
                      }}>
                      <Text
                        style={[
                          styles.reasonText,
                          selected && styles.reasonSelected,
                        ]}>
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}

            <Text style={[styles.fieldLabel, {marginTop: 16}]}>
              Describe your Issue (Optional)
            </Text>
            <TextInput
              value={issue}
              onChangeText={setIssue}
              placeholder="Tell us more about what happened..."
              placeholderTextColor="#9CA3AF"
              style={styles.issueBox}
              multiline
              textAlignVertical="top"
            />

            <Pressable
              style={[styles.submitBtn, (!reason || reportBusy) && {opacity: 0.5}]}
              disabled={!reason || reportBusy}
              onPress={() => {
                void submitReport();
              }}>
              {reportBusy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Submit Report</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#000'},
  rootLive: {backgroundColor: 'transparent'},
  remote: {flex: 1, resizeMode: 'cover'},
  fallbackAvatar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackLetter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    overflow: 'hidden',
    textAlign: 'center',
    lineHeight: 96,
    fontSize: 40,
    fontWeight: '800',
    color: '#FFF',
    backgroundColor: '#374151',
  },
  timerPill: {
    position: 'absolute',
    top: 28,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 20,
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  moreBtn: {
    position: 'absolute',
    top: 24,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 40,
  },
  menuBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 45,
  },
  menu: {
    position: 'absolute',
    top: 68,
    right: 16,
    width: 168,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 4,
    shadowColor: '#111827',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: {width: 0, height: 8},
    elevation: 8,
    zIndex: 50,
  },
  menuItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  menuLine: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E5E7EB',
  },
  menuText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },
  successToast: {
    position: 'absolute',
    top: 64,
    left: 16,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 55,
    elevation: 6,
  },
  successIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },
  successSub: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  selfLivePlaceholder: {
    position: 'absolute',
    top: 72,
    right: 16,
    width: 92,
    height: 128,
  },
  selfPip: {
    position: 'absolute',
    top: 72,
    right: 16,
    width: 92,
    height: 128,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  selfFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfLabel: {color: '#FFF', fontWeight: '800', fontSize: 13},
  selfCam: {
    marginTop: 4,
    color: 'rgba(255,255,255,0.75)',
    fontSize: 10,
    fontWeight: '700',
  },
  bottomPanel: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 0,
    alignItems: 'center',
  },
  earningsPill: {
    width: '100%',
    maxWidth: 340,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 18,
    gap: 10,
  },
  earningsCaption: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  earningsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  earningsValue: {
    color: '#16A34A',
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
  },
  ctrl: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(55,65,81,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrlActive: {backgroundColor: 'rgba(239,68,68,0.85)'},
  endCtrl: {backgroundColor: '#EF4444'},
  modalRoot: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    zIndex: 2,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    zIndex: 2,
  },
  modalHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  profileAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    marginBottom: 12,
  },
  profileAvatarFallback: {
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarLetter: {
    fontSize: 32,
    fontWeight: '800',
    color: '#374151',
  },
  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  vipBadge: {
    marginTop: 8,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  vipText: {
    color: '#B45309',
    fontWeight: '800',
    fontSize: 12,
  },
  profileMeta: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  selectBox: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  reasonList: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    overflow: 'hidden',
  },
  reasonItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  reasonBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  reasonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  reasonSelected: {
    color: '#EF4444',
  },
  issueBox: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    minHeight: 96,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
  },
  submitBtn: {
    marginTop: 18,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});

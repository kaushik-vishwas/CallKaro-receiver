import React from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {CrownIcon} from '@shared/components/icons';
import {receiverColors} from '@shared/theme';
import {QueueCaller} from '../services/callQueue.service';
import {formatMissedAgo} from '../utils/formatQueueTime';

type MissedCallPopupProps = {
  visible: boolean;
  caller: QueueCaller | null;
  autoCallingSec: number | null;
  calling: boolean;
  onCancel: () => void;
};

function MissedCallHeaderIcon() {
  return (
    <View style={styles.headerIconWrap}>
      <Ionicons name="call" size={16} color="#EF4444" />
      <View style={styles.strikeOne} />
      <View style={styles.strikeTwo} />
    </View>
  );
}

export function MissedCallPopup({
  visible,
  caller,
  autoCallingSec,
  calling,
  onCancel,
}: MissedCallPopupProps): React.JSX.Element {
  const actionLabel = calling
    ? autoCallingSec != null && autoCallingSec > 0
      ? `Auto Calling in ${autoCallingSec} Sec`
      : 'Auto Calling…'
    : autoCallingSec != null && autoCallingSec > 0
      ? `Auto Calling in ${autoCallingSec} Sec`
      : 'Call Back';

  return (
    <Modal
      visible={visible && Boolean(caller)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Missed Call</Text>
            <MissedCallHeaderIcon />
          </View>

          <View style={styles.avatarWrap}>
            <View style={styles.avatarRing}>
              <Image
                source={{
                  uri:
                    caller?.avatarUrl ||
                    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
                }}
                style={styles.avatar}
              />
            </View>
            <View style={styles.crownBadge}>
              <CrownIcon size={14} color={receiverColors.gold} />
            </View>
          </View>

          <Text style={styles.meta}>
            {caller?.age != null ? `${caller.age} y · ` : ''}
            LEVEL {caller?.level ?? 1}
          </Text>

          <Text style={styles.missedFrom}>
            Missed Call From{' '}
            <Text style={styles.nameHighlight}>{caller?.name || 'Caller'}</Text>
          </Text>
          <Text style={styles.timeAgo}>
            {formatMissedAgo(caller?.createdAt)}
          </Text>

          <Pressable
            style={styles.primaryBtn}
            disabled={calling}
            accessibilityRole="button">
            <Text style={styles.primaryBtnText}>{actionLabel}</Text>
          </Pressable>

          <Pressable
            onPress={onCancel}
            style={styles.cancelBtn}
            accessibilityRole="button"
            accessibilityLabel="Cancel">
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: receiverColors.overlay,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  card: {
    backgroundColor: receiverColors.white,
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: receiverColors.text,
  },
  headerIconWrap: {
    width: 22,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  strikeOne: {
    position: 'absolute',
    right: 1,
    top: 2,
    width: 12,
    height: 2,
    backgroundColor: '#EF4444',
    transform: [{rotate: '45deg'}],
  },
  strikeTwo: {
    position: 'absolute',
    right: 1,
    top: 2,
    width: 12,
    height: 2,
    backgroundColor: '#EF4444',
    transform: [{rotate: '-45deg'}],
  },
  avatarWrap: {
    width: 108,
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: receiverColors.primary,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#E5E7EB',
  },
  crownBadge: {
    position: 'absolute',
    bottom: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: receiverColors.white,
    borderWidth: 2,
    borderColor: receiverColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    fontSize: 13,
    fontWeight: '700',
    color: receiverColors.textSecondary,
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  missedFrom: {
    fontSize: 16,
    fontWeight: '700',
    color: receiverColors.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  nameHighlight: {
    color: receiverColors.primary,
    fontWeight: '800',
  },
  timeAgo: {
    fontSize: 13,
    color: receiverColors.textMuted,
    marginBottom: 18,
    fontWeight: '600',
  },
  primaryBtn: {
    width: '100%',
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: receiverColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  primaryBtnText: {
    color: receiverColors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  cancelBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  cancelText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '700',
  },
});

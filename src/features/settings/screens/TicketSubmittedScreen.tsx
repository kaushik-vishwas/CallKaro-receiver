import React, {useEffect, useState} from 'react';
import {ActivityIndicator, Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import {Alert} from '@shared/components/MessagePopup';
import * as Clipboard from 'expo-clipboard';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {MainStackParamList} from '@app/navigation/types';
import {useScreenInsets} from '@shared/hooks';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CopyIcon,
} from '@shared/components/icons';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';
import {SupportTicket, supportService} from '../services/support.service';

type Route = RouteProp<MainStackParamList, typeof ROUTE_NAMES.TICKET_SUBMITTED>;

export function TicketSubmittedScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const ticketId = route.params?.ticketId;
  const fromList = Boolean(route.params?.fromList);
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ticketId) {
      setLoading(false);
      return;
    }
    supportService
      .getTicket(ticketId)
      .then(setTicket)
      .catch(() => setTicket({id: ticketId, category: '', subject: '', status: 'in_review', statusLabel: 'In Review', estimatedResponse: 'Within 24 Hours'}))
      .finally(() => setLoading(false));
  }, [ticketId]);

  const onCopy = async () => {
    if (!ticket?.id) return;
    try {
      await Clipboard.setStringAsync(ticket.id);
      Alert.alert('Copied', 'Ticket ID copied to clipboard.');
    } catch {
      Alert.alert('Copy failed', ticket.id);
    }
  };

  const backToSupport = () => {
    (navigation as {navigate: (name: string) => void}).navigate(
      ROUTE_NAMES.CONTACT_SUPPORT,
    );
  };

  return (
    <View style={[styles.root, {paddingBottom: insets.bottom + 20}]}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title={fromList ? 'Ticket Details' : 'Ticket Submitted'} />

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={settingsColors.primary} />
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.checkWrap}>
            <CheckCircleIcon size={72} color="#22C55E" />
          </View>
          <Text style={styles.title}>
            {fromList ? 'Support Ticket' : 'Ticket Created Successfully'}
          </Text>
          <Text style={styles.sub}>
            {fromList
              ? 'Track the latest status of your support request below.'
              : 'Our support team has received your request and will get back to you shortly.'}
          </Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Ticket ID</Text>
              <View style={styles.idRow}>
                <Text style={styles.infoValue}>{ticket?.id || '—'}</Text>
                <Pressable style={styles.copyBtn} onPress={onCopy}>
                  <CopyIcon size={14} color={settingsColors.primaryDark} />
                  <Text style={styles.copyText}>Copy</Text>
                </Pressable>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Estimated Response</Text>
              <View style={styles.responsePill}>
                <Text style={styles.responseText}>
                  {ticket?.estimatedResponse || 'Within 24 Hours'}
                </Text>
              </View>
            </View>
            {ticket?.statusLabel ? (
              <>
                <View style={styles.divider} />
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Status</Text>
                  <Text style={styles.infoValue}>{ticket.statusLabel}</Text>
                </View>
              </>
            ) : null}
            {ticket?.adminNote ? (
              <>
                <View style={styles.divider} />
                <View style={styles.noteBlock}>
                  <Text style={styles.infoLabel}>Support reply</Text>
                  <Text style={styles.noteText}>{ticket.adminNote}</Text>
                </View>
              </>
            ) : null}
          </View>

          <View style={styles.actions}>
            <Pressable
              style={styles.primaryBtn}
              onPress={() =>
                (navigation as {navigate: (name: string) => void}).navigate(
                  ROUTE_NAMES.MY_SUPPORT_TICKETS,
                )
              }>
              <Text style={styles.primaryText}>Track Ticket</Text>
              <ArrowRightIcon size={18} color="#fff" />
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={backToSupport}>
              <Text style={styles.secondaryText}>Back to Support</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: settingsColors.background},
  loading: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  content: {
    flex: 1,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  checkWrap: {marginTop: 28, marginBottom: 18},
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: settingsColors.text,
    textAlign: 'center',
  },
  sub: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: settingsColors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  infoCard: {
    width: '100%',
    marginTop: 24,
    borderWidth: 1,
    borderColor: settingsColors.border,
    borderRadius: 16,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  infoLabel: {
    fontSize: 13,
    color: settingsColors.textSecondary,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '800',
    color: settingsColors.text,
  },
  idRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  copyBtn: {flexDirection: 'row', alignItems: 'center', gap: 4},
  copyText: {
    fontSize: 12,
    fontWeight: '700',
    color: settingsColors.primaryDark,
  },
  divider: {
    height: 1,
    backgroundColor: settingsColors.border,
    marginVertical: 14,
  },
  responsePill: {
    backgroundColor: '#F3E8FF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  responseText: {
    fontSize: 12,
    fontWeight: '800',
    color: settingsColors.primaryDark,
  },
  noteBlock: {
    gap: 6,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: settingsColors.text,
  },
  actions: {
    width: '100%',
    marginTop: 'auto',
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: settingsColors.primaryDark,
    borderRadius: 999,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: {color: '#fff', fontSize: 15, fontWeight: '800'},
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: settingsColors.primaryDark,
    borderRadius: 999,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    color: settingsColors.primaryDark,
    fontSize: 15,
    fontWeight: '800',
  },
});

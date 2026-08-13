import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTE_NAMES} from '@app/navigation/routeNames';
import {useScreenInsets} from '@shared/hooks';
import {
  ChevronRightIcon,
  HeadsetIcon,
  MailIcon,
  PhoneIcon,
  TicketIcon,
} from '@shared/components/icons';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';
import {
  SUPPORT_CONTACT,
  SupportTicket,
  supportService,
} from '../services/support.service';

function statusStyle(status: string) {
  if (status === 'solved' || status === 'closed') {
    return {bg: '#DCFCE7', text: '#15803D'};
  }
  if (status === 'in_review') {
    return {bg: '#FFEDD5', text: '#C2410C'};
  }
  return {bg: '#EDE9FE', text: '#6D28D9'};
}

function formatDate(value?: string) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function ContactSupportScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await supportService.listTickets(10);
      setTickets(list);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const go = (route: string, params?: object) => {
    (navigation as {navigate: (name: string, params?: object) => void}).navigate(
      route,
      params,
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title="Contact Support" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 28,
        }}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <HeadsetIcon size={22} color={settingsColors.primaryDark} />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>How can we help you?</Text>
            <Text style={styles.heroSub}>
              Choose a support method below. We usually respond within 24 hours.
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={[styles.badge, {backgroundColor: '#FCE7F3'}]}>
              <MailIcon size={18} color="#BE185D" />
            </View>
            <View style={styles.cardCopy}>
              <Text style={styles.cardTitle}>Email Support</Text>
              <Text style={styles.cardAccent}>{SUPPORT_CONTACT.email}</Text>
              <Text style={styles.cardSub}>
                Send us an email and our team will reply as soon as possible.
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.primaryBtn}
            onPress={() =>
              Linking.openURL(`mailto:${SUPPORT_CONTACT.email}`)
            }>
            <Text style={styles.primaryBtnText}>Send Email</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={[styles.badge, {backgroundColor: '#EDE9FE'}]}>
              <PhoneIcon size={18} color={settingsColors.primaryDark} />
            </View>
            <View style={styles.cardCopy}>
              <Text style={styles.cardTitle}>Phone Support</Text>
              <Text style={styles.cardAccent}>{SUPPORT_CONTACT.phone}</Text>
              <Text style={styles.cardSub}>
                Speak with our support team for urgent issues.
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => Linking.openURL(`tel:${SUPPORT_CONTACT.phoneTel}`)}>
            <Text style={styles.primaryBtnText}>Call Now</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={[styles.badge, {backgroundColor: '#DCFCE7'}]}>
              <TicketIcon size={18} color="#16A34A" />
            </View>
            <View style={styles.cardCopy}>
              <Text style={styles.cardTitle}>Raise Support Ticket</Text>
              <Text style={styles.cardSub}>
                Create a support ticket and track its progress in real-time.
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => go(ROUTE_NAMES.CREATE_SUPPORT_TICKET)}>
            <Text style={styles.primaryBtnText}>Create Ticket</Text>
          </Pressable>
        </View>

        <View style={styles.ticketsHead}>
          <Text style={styles.ticketsTitle}>My Tickets</Text>
          <Pressable onPress={() => go(ROUTE_NAMES.MY_SUPPORT_TICKETS)}>
            <Text style={styles.viewAll}>View All ›</Text>
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator color={settingsColors.primary} style={{marginTop: 12}} />
        ) : tickets.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No tickets yet</Text>
          </View>
        ) : (
          tickets.slice(0, 2).map(ticket => {
            const tone = statusStyle(ticket.status);
            return (
              <Pressable
                key={ticket.id}
                style={styles.ticketRow}
                onPress={() =>
                  go(ROUTE_NAMES.TICKET_SUBMITTED, {
                    ticketId: ticket.id,
                    fromList: true,
                  })
                }>
                <View style={{flex: 1}}>
                  <Text style={styles.ticketSubject} numberOfLines={1}>
                    {ticket.subject || ticket.category}
                  </Text>
                  <Text style={styles.ticketMeta}>
                    {ticket.id}
                    {ticket.createdAt ? `  •  ${formatDate(ticket.createdAt)}` : ''}
                  </Text>
                </View>
                <View style={[styles.statusPill, {backgroundColor: tone.bg}]}>
                  <Text style={[styles.statusText, {color: tone.text}]}>
                    {ticket.statusLabel}
                  </Text>
                </View>
                <ChevronRightIcon size={18} color={settingsColors.textMuted} />
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: settingsColors.background},
  hero: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    marginTop: 4,
  },
  heroIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: {flex: 1},
  heroTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: settingsColors.text,
  },
  heroSub: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: settingsColors.textSecondary,
  },
  card: {
    borderWidth: 1,
    borderColor: settingsColors.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  cardHead: {flexDirection: 'row', gap: 12, marginBottom: 12},
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCopy: {flex: 1},
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: settingsColors.text,
  },
  cardAccent: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '700',
    color: settingsColors.logout,
  },
  cardSub: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    color: settingsColors.textSecondary,
  },
  primaryBtn: {
    backgroundColor: settingsColors.primaryDark,
    borderRadius: 999,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },
  ticketsHead: {
    marginTop: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: settingsColors.text,
  },
  viewAll: {
    fontSize: 13,
    fontWeight: '700',
    color: settingsColors.logout,
  },
  empty: {
    borderWidth: 1,
    borderColor: settingsColors.border,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
  },
  emptyText: {color: settingsColors.textMuted, fontSize: 13},
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: settingsColors.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  ticketSubject: {
    fontSize: 14,
    fontWeight: '700',
    color: settingsColors.text,
  },
  ticketMeta: {
    marginTop: 3,
    fontSize: 11,
    color: settingsColors.textMuted,
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusText: {fontSize: 11, fontWeight: '800'},
});

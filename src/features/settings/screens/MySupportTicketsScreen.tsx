import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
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
import {ChevronRightIcon} from '@shared/components/icons';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';
import {SupportTicket, supportService} from '../services/support.service';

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

export function MySupportTicketsScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const navigation = useNavigation();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await supportService.listTickets(50);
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

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title="My Tickets" />
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={settingsColors.primary} />
        </View>
      ) : (
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
            />
          }
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 28,
          }}>
          {tickets.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>No tickets yet</Text>
              <Text style={styles.emptySub}>
                Create a support ticket when you need help.
              </Text>
              <Pressable
                style={styles.createBtn}
                onPress={() =>
                  (navigation as {navigate: (n: string) => void}).navigate(
                    ROUTE_NAMES.CREATE_SUPPORT_TICKET,
                  )
                }>
                <Text style={styles.createText}>Create Ticket</Text>
              </Pressable>
            </View>
          ) : (
            tickets.map(ticket => {
              const tone = statusStyle(ticket.status);
              return (
                <Pressable
                  key={ticket.id}
                  style={styles.row}
                  onPress={() =>
                    (
                      navigation as {
                        navigate: (n: string, p?: object) => void;
                      }
                    ).navigate(ROUTE_NAMES.TICKET_SUBMITTED, {
                      ticketId: ticket.id,
                      fromList: true,
                    })
                  }>
                  <View style={{flex: 1}}>
                    <Text style={styles.subject} numberOfLines={1}>
                      {ticket.subject || ticket.category}
                    </Text>
                    <Text style={styles.meta}>
                      {ticket.id}
                      {ticket.createdAt
                        ? `  •  ${formatDate(ticket.createdAt)}`
                        : ''}
                    </Text>
                  </View>
                  <View style={[styles.pill, {backgroundColor: tone.bg}]}>
                    <Text style={[styles.pillText, {color: tone.text}]}>
                      {ticket.statusLabel}
                    </Text>
                  </View>
                  <ChevronRightIcon size={18} color={settingsColors.textMuted} />
                </Pressable>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: settingsColors.background},
  loading: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  empty: {
    marginTop: 40,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: settingsColors.text,
  },
  emptySub: {
    marginTop: 8,
    fontSize: 13,
    color: settingsColors.textSecondary,
    textAlign: 'center',
  },
  createBtn: {
    marginTop: 18,
    backgroundColor: settingsColors.primaryDark,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  createText: {color: '#fff', fontWeight: '800'},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: settingsColors.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  subject: {fontSize: 14, fontWeight: '700', color: settingsColors.text},
  meta: {marginTop: 3, fontSize: 11, color: settingsColors.textMuted},
  pill: {borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5},
  pillText: {fontSize: 11, fontWeight: '800'},
});

import React, {useRef} from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useScreenInsets} from '@shared/hooks';
import {
  CircleOutlineIcon,
  ExternalLinkIcon,
  MailIcon,
  ScaleIcon,
  WarningIcon,
} from '@shared/components/icons';
import {SettingsHeader} from '../components/SettingsHeader';
import {settingsColors} from '../constants/settingsTheme';
import {
  TERMS_NAV,
  TERMS_UPDATED_AT,
  TERMS_VERSION,
} from '../constants/legalContent';

type SectionKey = (typeof TERMS_NAV)[number]['id'];

export function TermsConditionsScreen(): React.JSX.Element {
  const insets = useScreenInsets();
  const scrollRef = useRef<ScrollView>(null);
  const sectionY = useRef<Partial<Record<SectionKey, number>>>({});

  const jumpTo = (id: SectionKey) => {
    const y = sectionY.current[id];
    if (typeof y === 'number') {
      scrollRef.current?.scrollTo({y: Math.max(y - 12, 0), animated: true});
    }
  };

  const markSection = (id: SectionKey) => (event: {nativeEvent: {layout: {y: number}}}) => {
    sectionY.current[id] = event.nativeEvent.layout.y;
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SettingsHeader title="Terms & Conditions" />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 28,
        }}>
        <View style={styles.metaRow}>
          <Text style={styles.version}>DOCUMENT VERSION {TERMS_VERSION}</Text>
          <View style={styles.updatedPill}>
            <Text style={styles.updatedText}>Last Updated: {TERMS_UPDATED_AT}</Text>
          </View>
        </View>

        <Text style={styles.quickTitle}>QUICK NAVIGATION</Text>
        <View style={styles.navRow}>
          {TERMS_NAV.map(item => (
            <Pressable
              key={item.id}
              style={styles.navChip}
              onPress={() => jumpTo(item.id)}>
              <Text style={styles.navChipText}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <View onLayout={markSection('intro')} style={styles.section}>
          <Text style={styles.sectionHeading}>1. Introduction</Text>
          <Text style={styles.body}>
            Welcome to Callkaro, a social connection platform. By accessing or
            using our services, you agree to be bound by these Terms & Conditions.
            This is a legally binding agreement between you ("User", "Receiver",
            or "Creator") and Callkaro Systems Pvt Ltd.
          </Text>
        </View>

        <View onLayout={markSection('eligibility')} style={styles.section}>
          <Text style={styles.sectionHeading}>2. User Eligibility</Text>
          <View style={styles.bulletRow}>
            <CircleOutlineIcon size={14} color={settingsColors.textMuted} />
            <Text style={styles.bodyFlex}>
              You must be at least 18 years of age to use this platform.
            </Text>
          </View>
          <View style={styles.bulletRow}>
            <CircleOutlineIcon size={14} color={settingsColors.textMuted} />
            <Text style={styles.bodyFlex}>
              Users must provide accurate, up-to-date identification when prompted
              for KYC verification.
            </Text>
          </View>
        </View>

        <View onLayout={markSection('prohibited')} style={styles.section}>
          <View style={styles.headingRow}>
            <WarningIcon size={16} color="#BE123C" />
            <Text style={[styles.sectionHeading, {marginBottom: 0}]}>
              9. Prohibited Activities
            </Text>
          </View>

          <View style={styles.warnItem}>
            <WarningIcon size={16} color="#E11D48" />
            <Text style={styles.bodyFlex}>
              <Text style={styles.bold}>Harassment: </Text>
              Any form of verbal abuse, stalking, or harassment of other users
              will result in an immediate permanent ban.
            </Text>
          </View>
          <View style={styles.warnItem}>
            <WarningIcon size={16} color="#E11D48" />
            <Text style={styles.bodyFlex}>
              <Text style={styles.bold}>Data Scraping: </Text>
              Automated extraction of user data or receiver profiles is strictly
              prohibited.
            </Text>
          </View>
          <View style={styles.warnItem}>
            <WarningIcon size={16} color="#E11D48" />
            <Text style={styles.bodyFlex}>
              <Text style={styles.bold}>Off-Platform Transactions: </Text>
              Attempting to move financial transactions outside of Callkaro's
              official coin system is a violation.
            </Text>
          </View>
        </View>

        <View onLayout={markSection('withdrawals')} style={styles.section}>
          <Text style={styles.sectionHeading}>7. Withdrawals</Text>
          <Text style={styles.body}>
            Receivers can withdraw their earned coins subject to the saved
            conditions:
          </Text>
          <View style={styles.infoRow}>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Minimum Payout</Text>
              <Text style={styles.infoValueAccent}>500 Coins</Text>
            </View>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Processing Time</Text>
              <Text style={styles.infoValue}>3-5 Business Days</Text>
            </View>
          </View>
        </View>

        <View onLayout={markSection('contact')} style={styles.helpCard}>
          <Text style={styles.helpTitle}>Need More Information?</Text>
          <Text style={styles.helpSub}>
            Our legal team is here to help clarify any points.
          </Text>

          <View style={styles.contactRow}>
            <MailIcon size={18} color={settingsColors.primaryDark} />
            <View>
              <Text style={styles.contactLabel}>SUPPORT EMAIL</Text>
              <Text style={styles.contactValue}>support@callkaro.com</Text>
            </View>
          </View>
          <View style={styles.contactRow}>
            <ScaleIcon size={18} color={settingsColors.primaryDark} />
            <View>
              <Text style={styles.contactLabel}>LEGAL CONTACT</Text>
              <Text style={styles.contactValue}>legal@callkaro.com</Text>
            </View>
          </View>

          <Pressable
            style={styles.contactBtn}
            onPress={() => Linking.openURL('mailto:support@callkaro.com')}>
            <Text style={styles.contactBtnText}>Contact Support</Text>
            <ExternalLinkIcon size={16} color="#fff" />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: settingsColors.background,
  },
  metaRow: {
    marginTop: 8,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  version: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: settingsColors.textMuted,
    flexShrink: 1,
  },
  updatedPill: {
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  updatedText: {
    fontSize: 11,
    fontWeight: '600',
    color: settingsColors.textSecondary,
  },
  quickTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: settingsColors.primaryDark,
    marginBottom: 10,
  },
  navRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  navChip: {
    borderWidth: 1,
    borderColor: settingsColors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  navChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: settingsColors.text,
  },
  section: {
    marginBottom: 22,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: '#BE123C',
    marginBottom: 8,
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
    color: settingsColors.textSecondary,
  },
  bodyFlex: {
    flex: 1,
    fontSize: 14,
    lineHeight: 22,
    color: settingsColors.textSecondary,
  },
  bold: {
    fontWeight: '800',
    color: settingsColors.text,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
    marginTop: 2,
  },
  warnItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
    marginTop: 4,
  },
  infoRow: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  infoCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: settingsColors.border,
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#FAFAFA',
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: settingsColors.textMuted,
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '800',
    color: settingsColors.text,
  },
  infoValueAccent: {
    fontSize: 14,
    fontWeight: '800',
    color: settingsColors.link,
  },
  helpCard: {
    marginTop: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: settingsColors.border,
    backgroundColor: '#F7F7F8',
    padding: 16,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: settingsColors.text,
  },
  helpSub: {
    marginTop: 6,
    marginBottom: 14,
    fontSize: 13,
    color: settingsColors.textSecondary,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  contactLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: settingsColors.textMuted,
  },
  contactValue: {
    marginTop: 2,
    fontSize: 14,
    fontWeight: '800',
    color: settingsColors.text,
  },
  contactBtn: {
    marginTop: 8,
    backgroundColor: settingsColors.primaryDark,
    borderRadius: 14,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  contactBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
});

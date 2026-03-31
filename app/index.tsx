import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  EmptyCard,
  KeyValueRow,
  ScreenScrollView,
  SectionTitle,
  StatCard,
  Surface,
} from '../src/components/common';
import { getStrings } from '../src/i18n/translations';
import { useAppData } from '../src/store/app-store';
import { formatCurrency } from '../src/utils/calculations';
import type { Language } from '../src/types';

export default function DashboardScreen() {
  const router = useRouter();
  const {
    bills,
    customers,
    createBill,
    isHydrated,
    setLanguage,
    settings: { language },
  } = useAppData();
  const strings = getStrings(language);

  if (!isHydrated) {
    return (
      <ScreenScrollView>
        <Surface>
          <Text style={styles.loadingText}>{strings.dashboard.loadingWorkspace}</Text>
        </Surface>
      </ScreenScrollView>
    );
  }

  const totalWork = bills.reduce((sum, bill) => sum + bill.totals.workTotal, 0);
  const totalNet = bills.reduce((sum, bill) => sum + bill.totals.netPayable, 0);
  const customerLookup = new Map(customers.map((customer) => [customer.id, customer]));

  const handleCreateBill = () => {
    const billId = createBill();
    router.push(`/bills/${billId}`);
  };

  const renderLanguageChip = (value: Language, label: string) => (
    <Pressable
      onPress={() => setLanguage(value)}
      style={({ pressed }) => [
        styles.languageChip,
        language === value && styles.languageChipActive,
        pressed && styles.languageChipPressed,
      ]}
    >
      <Text style={[styles.languageChipLabel, language === value && styles.languageChipLabelActive]}>{label}</Text>
    </Pressable>
  );

  return (
    <ScreenScrollView>
      <Surface style={styles.languageCard}>
        <Text style={styles.languageTitle}>{strings.language.title}</Text>
        <Text style={styles.languageDescription}>{strings.language.description}</Text>
        <View style={styles.languageRow}>
          {renderLanguageChip('en', strings.language.english)}
          {renderLanguageChip('hi', strings.language.hindi)}
        </View>
      </Surface>

      <Surface style={styles.heroCard}>
        <Text style={styles.heroTitle}>{strings.dashboard.heroTitle}</Text>
        <Text style={styles.heroText}>{strings.dashboard.heroText}</Text>
        <View style={styles.heroActions}>
          <ActionButton label={strings.common.createNewBill} onPress={handleCreateBill} />
          <ActionButton label={strings.common.manageMasters} onPress={() => router.push('/masters')} variant="secondary" />
        </View>
      </Surface>

      <View style={styles.statsGrid}>
        <StatCard label={strings.dashboard.bills} value={String(bills.length)} tone="green" />
        <StatCard label={strings.dashboard.workTotal} value={formatCurrency(totalWork)} tone="sand" />
        <StatCard label={strings.dashboard.netPayable} value={formatCurrency(totalNet)} tone="rust" />
      </View>

      <SectionTitle
        eyebrow={strings.dashboard.monthlyBills}
        title={strings.dashboard.recentBills}
        description={strings.dashboard.recentBillsDescription}
      />

      {bills.length === 0 ? (
        <EmptyCard
          title={strings.dashboard.noBillsTitle}
          description={strings.dashboard.noBillsDescription}
        />
      ) : (
        bills.map((bill) => {
          const customer = bill.customerProfileId ? customerLookup.get(bill.customerProfileId) : undefined;

          return (
            <Pressable
              key={bill.id}
              onPress={() => router.push(`/bills/${bill.id}`)}
              style={({ pressed }) => [styles.billCard, pressed && styles.cardPressed]}
            >
              <View style={styles.billHeader}>
                <View>
                  <Text style={styles.billNumber}>{strings.dashboard.billPrefix} #{bill.billNumber}</Text>
                  <Text style={styles.billSubline}>{bill.monthLabel}</Text>
                </View>
                <Text style={styles.billAmount}>{formatCurrency(bill.totals.netPayable)}</Text>
              </View>

              <KeyValueRow label={strings.dashboard.customer} value={customer?.name ?? strings.dashboard.selectCustomer} />
              <KeyValueRow label={strings.dashboard.billDate} value={bill.billDate} />
              <KeyValueRow label={strings.dashboard.entries} value={`${bill.entries.length} ${strings.dashboard.rows}`} />
              <KeyValueRow label={strings.dashboard.dieselDeduction} value={formatCurrency(bill.totals.dieselAmount)} />
            </Pressable>
          );
        })
      )}
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  loadingText: {
    color: '#3d3d2f',
    fontSize: 16,
  },
  languageCard: {
    backgroundColor: '#fef7eb',
    borderColor: '#e6d2b1',
    borderWidth: 1,
  },
  languageTitle: {
    color: '#2b2017',
    fontSize: 20,
    fontWeight: '800',
  },
  languageDescription: {
    color: '#776553',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  languageRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  languageChip: {
    backgroundColor: '#fffdf8',
    borderColor: '#dbc9aa',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  languageChipActive: {
    backgroundColor: '#1d2924',
    borderColor: '#1d2924',
  },
  languageChipPressed: {
    opacity: 0.9,
  },
  languageChipLabel: {
    color: '#34271d',
    fontSize: 14,
    fontWeight: '700',
  },
  languageChipLabelActive: {
    color: '#f6ead4',
  },
  heroCard: {
    backgroundColor: '#14211d',
  },
  heroTitle: {
    color: '#f8ead2',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  heroText: {
    color: '#d0c6b3',
    fontSize: 15,
    lineHeight: 22,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  billCard: {
    backgroundColor: '#fffaf2',
    borderColor: '#d7c6a5',
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 14,
    padding: 18,
  },
  cardPressed: {
    opacity: 0.88,
  },
  billHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  billNumber: {
    color: '#22201a',
    fontSize: 18,
    fontWeight: '700',
  },
  billSubline: {
    color: '#8a7050',
    fontSize: 13,
    marginTop: 2,
  },
  billAmount: {
    color: '#bf5f36',
    fontSize: 18,
    fontWeight: '800',
  },
});

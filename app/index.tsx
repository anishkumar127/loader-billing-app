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
import { useAppData } from '../src/store/app-store';
import { formatCurrency } from '../src/utils/calculations';

export default function DashboardScreen() {
  const router = useRouter();
  const { bills, customers, createBill, isHydrated } = useAppData();

  if (!isHydrated) {
    return (
      <ScreenScrollView>
        <Surface>
          <Text style={styles.loadingText}>Loading your loader billing workspace...</Text>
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

  return (
    <ScreenScrollView>
      {/* <SectionTitle
        eyebrow="Construction billing"
        // title="Track loader hours, diesel, and A4 invoices"
        // description="Offline Expo app for monthly loader records with local storage and ready-to-share PDF bills."
      /> */}

      <Surface style={styles.heroCard}>
        <Text style={styles.heroTitle}>Built for construction site daily running records</Text>
        <Text style={styles.heroText}>
          Enter working hours, subtract breaks, apply dynamic hourly rate, deduct diesel, and export the final bill in A4 format.
        </Text>
        <View style={styles.heroActions}>
          <ActionButton label="Create New Bill" onPress={handleCreateBill} />
          <ActionButton label="Manage Masters" onPress={() => router.push('/masters')} variant="secondary" />
        </View>
      </Surface>

      <View style={styles.statsGrid}>
        <StatCard label="Bills" value={String(bills.length)} tone="green" />
        <StatCard label="Work Total" value={formatCurrency(totalWork)} tone="sand" />
        <StatCard label="Net Payable" value={formatCurrency(totalNet)} tone="rust" />
      </View>

      <SectionTitle
        eyebrow="Monthly bills"
        title="Recent bills"
        description="Open a bill to edit entries, diesel summary, and PDF preview."
      />

      {bills.length === 0 ? (
        <EmptyCard
          title="No bills yet"
          description="Create your first monthly bill to start recording loader machine work."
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
                  <Text style={styles.billNumber}>Bill #{bill.billNumber}</Text>
                  <Text style={styles.billSubline}>{bill.monthLabel}</Text>
                </View>
                <Text style={styles.billAmount}>{formatCurrency(bill.totals.netPayable)}</Text>
              </View>

              <KeyValueRow label="Customer" value={customer?.name ?? 'Select customer'} />
              <KeyValueRow label="Bill date" value={bill.billDate} />
              <KeyValueRow label="Entries" value={`${bill.entries.length} rows`} />
              <KeyValueRow label="Diesel deduction" value={formatCurrency(bill.totals.dieselAmount)} />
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

import { useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  EmptyCard,
  KeyValueRow,
  LabeledInput,
  ScreenScrollView,
  SectionTitle,
  SelectionCard,
  Surface,
  ValidationModal,
} from '../../src/components/common';
import { useAppData } from '../../src/store/app-store';
import { formatCurrency } from '../../src/utils/calculations';
import { validateBillForPdf } from '../../src/utils/pdf-validation';

function readParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

function parseNumber(input: string): number {
  const value = Number(input.replace(/[^0-9.]/g, ''));
  return Number.isFinite(value) ? value : 0;
}

export default function BillEditorScreen() {
  const params = useLocalSearchParams<{ billId: string }>();
  const router = useRouter();
  const billId = readParam(params.billId);

  const {
    bills,
    companies,
    customers,
    machines,
    banks,
    updateBillMeta,
    updateBillDiesel,
    deleteBill,
    deleteEntry,
  } = useAppData();

  const bill = bills.find((item) => item.id === billId);
  const [showValidationModal, setShowValidationModal] = useState(false);

  if (!bill) {
    return (
      <ScreenScrollView>
        <EmptyCard title="Bill not found" description="This bill no longer exists. Go back and create a new monthly bill." />
      </ScreenScrollView>
    );
  }

  const selectedCompany = companies.find((item) => item.id === bill.companyProfileId);
  const selectedCustomer = customers.find((item) => item.id === bill.customerProfileId);
  const selectedMachine = machines.find((item) => item.id === bill.machineProfileId);
  const selectedBank = banks.find((item) => item.id === bill.bankProfileId);
  const pdfValidation = useMemo(
    () =>
      validateBillForPdf({
        bill,
        company: selectedCompany,
        customer: selectedCustomer,
        machine: selectedMachine,
        bank: selectedBank,
      }),
    [bill, selectedBank, selectedCompany, selectedCustomer, selectedMachine]
  );

  const handlePreviewPress = () => {
    if (!pdfValidation.isValid) {
      setShowValidationModal(true);
      return;
    }

    router.push(`/bills/${bill.id}/preview`);
  };

  return (
    <>
      <ScreenScrollView>
        <SectionTitle
          eyebrow={`Bill #${bill.billNumber}`}
          title={bill.monthLabel}
          description="Edit invoice details, add daily working rows, and preview the final A4 PDF."
        />

        <Surface>
          <Text style={styles.blockTitle}>Bill details</Text>
          <LabeledInput label="Bill number" value={bill.billNumber} onChangeText={(value) => updateBillMeta(bill.id, { billNumber: value })} placeholder="01" />
          <LabeledInput
            label="Bill date"
            value={bill.billDate}
            onChangeText={(value) => updateBillMeta(bill.id, { billDate: value })}
            placeholder="YYYY-MM-DD"
            helperText="Use ISO date format."
          />
          <LabeledInput
            label="Month label"
            value={bill.monthLabel}
            onChangeText={(value) => updateBillMeta(bill.id, { monthLabel: value })}
            placeholder="December 2025"
          />
          <LabeledInput
            label="Hourly rate"
            value={String(bill.hourlyRate)}
            onChangeText={(value) => updateBillMeta(bill.id, { hourlyRate: parseNumber(value) })}
            placeholder="1200"
            keyboardType="number-pad"
            helperText="All row amounts auto-refresh from this rate."
          />
          <LabeledInput
            label="Notes"
            value={bill.notes}
            onChangeText={(value) => updateBillMeta(bill.id, { notes: value })}
            placeholder="Optional invoice notes"
            multiline
          />
        </Surface>

        <Surface>
          <Text style={styles.blockTitle}>Select masters</Text>
          <Text style={styles.blockDescription}>Tap one card from each section. These saved details will be printed on the PDF.</Text>

          <Text style={styles.selectionHeading}>Company</Text>
          <View style={styles.selectionGrid}>
            {companies.map((company) => (
              <SelectionCard
                key={company.id}
                title={company.name}
                subtitle={company.address}
                selected={company.id === bill.companyProfileId}
                onPress={() => updateBillMeta(bill.id, { companyProfileId: company.id })}
              />
            ))}
          </View>

          <Text style={styles.selectionHeading}>Customer / site</Text>
          <View style={styles.selectionGrid}>
            {customers.map((customer) => (
              <SelectionCard
                key={customer.id}
                title={customer.name}
                subtitle={customer.siteName}
                selected={customer.id === bill.customerProfileId}
                onPress={() => updateBillMeta(bill.id, { customerProfileId: customer.id })}
              />
            ))}
          </View>

          <Text style={styles.selectionHeading}>Machine</Text>
          <View style={styles.selectionGrid}>
            {machines.map((machine) => (
              <SelectionCard
                key={machine.id}
                title={machine.name}
                subtitle={`${machine.code} • ${machine.type}`}
                selected={machine.id === bill.machineProfileId}
                onPress={() => updateBillMeta(bill.id, { machineProfileId: machine.id })}
              />
            ))}
          </View>

          <Text style={styles.selectionHeading}>Bank</Text>
          <View style={styles.selectionGrid}>
            {banks.map((bank) => (
              <SelectionCard
                key={bank.id}
                title={bank.bankName}
                subtitle={`${bank.accountHolder} • ${bank.accountType}`}
                selected={bank.id === bill.bankProfileId}
                onPress={() => updateBillMeta(bill.id, { bankProfileId: bank.id })}
              />
            ))}
          </View>

          {!selectedCompany || !selectedCustomer || !selectedMachine || !selectedBank ? (
            <Text style={styles.warningText}>Select all masters before sharing the PDF. You can manage them anytime from the Masters screen.</Text>
          ) : null}

          <View style={styles.inlineActions}>
            <ActionButton label="Open Masters" onPress={() => router.push('/masters')} variant="secondary" />
          </View>
        </Surface>

        <Surface>
          <Text style={styles.blockTitle}>Daily work entries</Text>
          <Text style={styles.blockDescription}>Same-day shifts only. Break defaults to 30 minutes and remains editable per row.</Text>

          <View style={styles.inlineActions}>
            <ActionButton label="Add Entry" onPress={() => router.push(`/bills/${bill.id}/entry`)} />
          </View>

          {bill.entries.length === 0 ? (
            <EmptyCard title="No work entries yet" description="Add each day's start time, end time, break, and let the app calculate total time and amount." />
          ) : (
            bill.entries.map((entry) => (
              <Surface key={entry.id} style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <View>
                    <Text style={styles.entryDate}>{entry.date}</Text>
                    <Text style={styles.entryMeta}>
                      {entry.startTime} to {entry.endTime} • Break {entry.breakMinutes} min
                    </Text>
                  </View>
                  <Text style={styles.entryAmount}>{formatCurrency(entry.amount)}</Text>
                </View>

                <KeyValueRow label="Duration" value={entry.displayDuration} />

                <View style={styles.inlineActions}>
                  <ActionButton label="Edit" onPress={() => router.push(`/bills/${bill.id}/entry?entryId=${entry.id}`)} variant="secondary" />
                  <ActionButton
                    label="Delete"
                    onPress={() =>
                      Alert.alert('Delete entry?', `Remove entry for ${entry.date}?`, [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => deleteEntry(bill.id, entry.id) },
                      ])
                    }
                    variant="ghost"
                  />
                </View>
              </Surface>
            ))
          )}
        </Surface>

        <Surface>
          <Text style={styles.blockTitle}>Diesel deduction</Text>
          <LabeledInput
            label="From date"
            value={bill.diesel.fromDate}
            onChangeText={(value) => updateBillDiesel(bill.id, { fromDate: value })}
            placeholder="YYYY-MM-DD"
          />
          <LabeledInput
            label="To date"
            value={bill.diesel.toDate}
            onChangeText={(value) => updateBillDiesel(bill.id, { toDate: value })}
            placeholder="YYYY-MM-DD"
          />
          <LabeledInput
            label="Total litres"
            value={String(bill.diesel.litres)}
            onChangeText={(value) => updateBillDiesel(bill.id, { litres: parseNumber(value) })}
            placeholder="1335"
            keyboardType="numeric"
          />
          <LabeledInput
            label="Rate per litre"
            value={String(bill.diesel.ratePerLitre)}
            onChangeText={(value) => updateBillDiesel(bill.id, { ratePerLitre: parseNumber(value) })}
            placeholder="90"
            keyboardType="numeric"
          />
          <KeyValueRow label="Diesel amount" value={formatCurrency(bill.totals.dieselAmount)} highlight />
        </Surface>

        <Surface>
          <Text style={styles.blockTitle}>Bill totals</Text>
          <KeyValueRow label="Selected company" value={selectedCompany?.name ?? 'Not selected'} />
          <KeyValueRow label="Selected customer" value={selectedCustomer?.name ?? 'Not selected'} />
          <KeyValueRow label="Selected machine" value={selectedMachine?.name ?? 'Not selected'} />
          <KeyValueRow label="Work total" value={formatCurrency(bill.totals.workTotal)} />
          <KeyValueRow label="Diesel deduction" value={formatCurrency(bill.totals.dieselAmount)} />
          <KeyValueRow label="Net payable" value={formatCurrency(bill.totals.netPayable)} highlight />
          <KeyValueRow label="Combined running time" value={bill.totals.displayDuration} />
        </Surface>

        <View style={styles.footerActions}>
          <ActionButton label="Preview A4 PDF" onPress={handlePreviewPress} />
          <ActionButton
            label="Delete Bill"
            onPress={() =>
              Alert.alert('Delete bill?', 'This monthly bill and all its entries will be removed.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    deleteBill(bill.id);
                    router.replace('/');
                  },
                },
              ])
            }
            variant="ghost"
          />
        </View>
      </ScreenScrollView>

      <ValidationModal
        visible={showValidationModal}
        title="Complete the bill before PDF preview"
        description="Please fill the required details below so the invoice preview and PDF come out correctly."
        items={pdfValidation.missingItems}
        primaryLabel={pdfValidation.needsMasters ? 'Open Masters' : 'Add Entry'}
        onPrimaryPress={() => {
          setShowValidationModal(false);
          if (pdfValidation.needsMasters) {
            router.push('/masters');
            return;
          }

          router.push(`/bills/${bill.id}/entry`);
        }}
        secondaryLabel={pdfValidation.needsMasters && pdfValidation.needsEntries ? 'Add Entry' : undefined}
        onSecondaryPress={
          pdfValidation.needsMasters && pdfValidation.needsEntries
            ? () => {
                setShowValidationModal(false);
                router.push(`/bills/${bill.id}/entry`);
              }
            : undefined
        }
        onClose={() => setShowValidationModal(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  blockTitle: {
    color: '#201b15',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 6,
  },
  blockDescription: {
    color: '#7d6c58',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  selectionHeading: {
    color: '#423123',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
    marginTop: 16,
  },
  selectionGrid: {
    gap: 10,
  },
  warningText: {
    color: '#a3512e',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
  },
  inlineActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  entryCard: {
    marginTop: 12,
    padding: 14,
  },
  entryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  entryDate: {
    color: '#231b14',
    fontSize: 16,
    fontWeight: '700',
  },
  entryMeta: {
    color: '#7d6a53',
    fontSize: 13,
    marginTop: 4,
  },
  entryAmount: {
    color: '#b75f34',
    fontSize: 16,
    fontWeight: '800',
  },
  footerActions: {
    gap: 12,
    marginBottom: 16,
  },
});

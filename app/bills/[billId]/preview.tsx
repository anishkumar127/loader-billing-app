import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  EmptyCard,
  KeyValueRow,
  ScreenScrollView,
  SectionTitle,
  Surface,
} from '../../../src/components/common';
import { useAppData } from '../../../src/store/app-store';
import { formatCurrency } from '../../../src/utils/calculations';
import { buildBillHtml } from '../../../src/utils/pdf';

function readParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

export default function BillPreviewScreen() {
  const params = useLocalSearchParams<{ billId: string }>();
  const billId = readParam(params.billId);
  const [isGenerating, setIsGenerating] = useState(false);

  const { bills, companies, customers, machines, banks } = useAppData();
  const bill = bills.find((item) => item.id === billId);

  if (!bill) {
    return (
      <ScreenScrollView>
        <EmptyCard title="Bill not found" description="This bill may have been deleted. Open a valid bill and try again." />
      </ScreenScrollView>
    );
  }

  const company = companies.find((item) => item.id === bill.companyProfileId);
  const customer = customers.find((item) => item.id === bill.customerProfileId);
  const machine = machines.find((item) => item.id === bill.machineProfileId);
  const bank = banks.find((item) => item.id === bill.bankProfileId);

  const handleSharePdf = async () => {
    try {
      setIsGenerating(true);
      const html = buildBillHtml({ bill, company, customer, machine, bank });
      const file = await Print.printToFileAsync({ html, base64: false });
      const canShare = await Sharing.isAvailableAsync();

      if (canShare) {
        await Sharing.shareAsync(file.uri, {
          UTI: '.pdf',
          mimeType: 'application/pdf',
          dialogTitle: `Loader bill ${bill.billNumber}`,
        });
      } else {
        Alert.alert('PDF generated', `Saved at:\n${file.uri}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown PDF generation error.';
      Alert.alert('PDF generation failed', message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <ScreenScrollView>
      <SectionTitle
        eyebrow="Preview before export"
        title={`Bill #${bill.billNumber}`}
        description="This mobile preview shows the same data that will be placed into the final A4 invoice PDF."
      />

      <Surface style={styles.previewShell}>
        <Text style={styles.companyName}>{company?.name ?? 'Select company'}</Text>
        <Text style={styles.companyLine}>{company?.address ?? 'Company address missing'}</Text>
        <Text style={styles.metaLine}>Bill No. {bill.billNumber} • Date {bill.billDate}</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionHeader}>Customer / site</Text>
        <Text style={styles.previewText}>{customer?.name ?? 'Customer not selected'}</Text>
        <Text style={styles.previewSubtext}>{customer?.siteName ?? 'Site not selected'}</Text>
        <Text style={styles.previewSubtext}>{customer?.address ?? 'Customer address missing'}</Text>

        <Text style={styles.sectionHeader}>Machine & rate</Text>
        <Text style={styles.previewText}>{machine?.name ?? 'Machine not selected'}</Text>
        <Text style={styles.previewSubtext}>{machine ? `${machine.code} • ${machine.type}` : 'Machine code and type missing'}</Text>
        <Text style={styles.previewSubtext}>Hourly rate: {formatCurrency(bill.hourlyRate)}</Text>
        <Text style={styles.previewSubtext}>Month: {bill.monthLabel}</Text>

        <Text style={styles.sectionHeader}>Rows</Text>
        {bill.entries.length === 0 ? (
          <Text style={styles.previewSubtext}>No rows added yet.</Text>
        ) : (
          bill.entries.map((entry) => (
            <View key={entry.id} style={styles.previewRow}>
              <View style={styles.previewRowMain}>
                <Text style={styles.previewText}>{entry.date}</Text>
                <Text style={styles.previewSubtext}>
                  {entry.startTime} to {entry.endTime} • Break {entry.breakMinutes} min
                </Text>
              </View>
              <View style={styles.previewRowSide}>
                <Text style={styles.previewText}>{entry.displayDuration}</Text>
                <Text style={styles.previewAmount}>{formatCurrency(entry.amount)}</Text>
              </View>
            </View>
          ))
        )}

        <Text style={styles.sectionHeader}>Totals</Text>
        <KeyValueRow label="Work total" value={formatCurrency(bill.totals.workTotal)} />
        <KeyValueRow label="Diesel deduction" value={formatCurrency(bill.totals.dieselAmount)} />
        <KeyValueRow label="Net payable" value={formatCurrency(bill.totals.netPayable)} highlight />

        <Text style={styles.sectionHeader}>Diesel</Text>
        <Text style={styles.previewSubtext}>
          {bill.diesel.fromDate} to {bill.diesel.toDate} • {bill.diesel.litres} LTR × {formatCurrency(bill.diesel.ratePerLitre)}
        </Text>

        <Text style={styles.sectionHeader}>Bank details</Text>
        <Text style={styles.previewText}>{bank?.bankName ?? 'Bank not selected'}</Text>
        <Text style={styles.previewSubtext}>{bank?.accountHolder ?? 'Account holder missing'}</Text>
        <Text style={styles.previewSubtext}>{bank ? `${bank.accountNumber} • ${bank.ifsc}` : 'Account number and IFSC missing'}</Text>
        <Text style={styles.previewSubtext}>{bank ? `${bank.branch} • ${bank.accountType}` : 'Branch and account type missing'}</Text>
      </Surface>

      <ActionButton label={isGenerating ? 'Generating PDF...' : 'Generate & Share PDF'} onPress={handleSharePdf} disabled={isGenerating} />
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  previewShell: {
    backgroundColor: '#fffdf8',
    borderColor: '#d7ccb7',
    borderWidth: 1,
  },
  companyName: {
    color: '#1f1c18',
    fontSize: 24,
    fontWeight: '800',
  },
  companyLine: {
    color: '#6e5f4e',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  metaLine: {
    color: '#8a7459',
    fontSize: 13,
    marginTop: 10,
  },
  divider: {
    backgroundColor: '#dfd4bf',
    height: 1,
    marginVertical: 18,
  },
  sectionHeader: {
    color: '#433224',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
    marginTop: 14,
    textTransform: 'uppercase',
  },
  previewText: {
    color: '#211b15',
    fontSize: 15,
    fontWeight: '600',
  },
  previewSubtext: {
    color: '#756652',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  previewRow: {
    borderBottomColor: '#ece3d2',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  previewRowMain: {
    flex: 1,
  },
  previewRowSide: {
    alignItems: 'flex-end',
    flexShrink: 1,
  },
  previewAmount: {
    color: '#b35a33',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 3,
  },
});

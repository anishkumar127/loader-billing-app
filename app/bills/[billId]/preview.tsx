import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  EmptyCard,
  KeyValueRow,
  ScreenScrollView,
  SectionTitle,
  Surface,
  ValidationModal,
} from '../../../src/components/common';
import { getStrings } from '../../../src/i18n/translations';
import { useAppData } from '../../../src/store/app-store';
import { formatCurrency, formatDurationLocalized } from '../../../src/utils/calculations';
import { buildBillHtml } from '../../../src/utils/pdf';
import { validateBillForPdf } from '../../../src/utils/pdf-validation';

function readParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

export default function BillPreviewScreen() {
  const params = useLocalSearchParams<{ billId: string }>();
  const router = useRouter();
  const billId = readParam(params.billId);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);

  const {
    bills,
    companies,
    customers,
    machines,
    banks,
    settings: { language },
  } = useAppData();
  const strings = getStrings(language);
  const bill = bills.find((item) => item.id === billId);
  const company = bill ? companies.find((item) => item.id === bill.companyProfileId) : undefined;
  const customer = bill ? customers.find((item) => item.id === bill.customerProfileId) : undefined;
  const machine = bill ? machines.find((item) => item.id === bill.machineProfileId) : undefined;
  const bank = bill ? banks.find((item) => item.id === bill.bankProfileId) : undefined;
  const pdfValidation = useMemo(
    () =>
      !bill
        ? {
            isValid: false,
            missingItems: [],
            needsMasters: false,
            needsEntries: false,
          }
        : validateBillForPdf({
            bill,
            language,
            company,
            customer,
            machine,
            bank,
          }),
    [bank, bill, company, customer, language, machine]
  );

  useEffect(() => {
    if (bill && !pdfValidation.isValid) {
      setShowValidationModal(true);
    }
  }, [bill, pdfValidation.isValid]);

  if (!bill) {
    return (
      <ScreenScrollView>
        <EmptyCard title={strings.entry.billNotFoundTitle} description={strings.entry.billNotFoundDescription} />
      </ScreenScrollView>
    );
  }

  const handleSharePdf = async () => {
    if (!pdfValidation.isValid) {
      setShowValidationModal(true);
      return;
    }

    try {
      setIsGenerating(true);
      const html = buildBillHtml({ bill, language, company, customer, machine, bank });
      const file = await Print.printToFileAsync({ html, base64: false });
      const canShare = await Sharing.isAvailableAsync();

      if (canShare) {
        await Sharing.shareAsync(file.uri, {
          UTI: '.pdf',
          mimeType: 'application/pdf',
          dialogTitle: `${strings.preview.dialogTitlePrefix} ${bill.billNumber}`,
        });
      } else {
        Alert.alert(strings.preview.pdfGenerated, `Saved at:\n${file.uri}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown PDF generation error.';
      Alert.alert(strings.preview.pdfFailed, message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <ScreenScrollView>
        <SectionTitle
          eyebrow={strings.preview.eyebrow}
          title={`${strings.preview.previewTitlePrefix} #${bill.billNumber}`}
          description={strings.preview.description}
        />

        {!pdfValidation.isValid ? (
          <Surface style={styles.bannerCard}>
            <Text style={styles.bannerTitle}>{strings.preview.bannerTitle}</Text>
            <Text style={styles.bannerText}>{strings.preview.bannerText}</Text>
          </Surface>
        ) : null}

        <Surface style={styles.previewShell}>
          <Text style={styles.companyName}>{company?.name ?? strings.preview.selectCompany}</Text>
          <Text style={styles.companyLine}>{company?.address ?? strings.preview.companyAddressMissing}</Text>
          <Text style={styles.metaLine}>{strings.pdf.billNo} {bill.billNumber} • {strings.pdf.date} {bill.billDate}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionHeader}>{strings.preview.customerSite}</Text>
          <Text style={styles.previewText}>{customer?.name ?? strings.preview.customerNotSelected}</Text>
          <Text style={styles.previewSubtext}>{customer?.siteName ?? strings.preview.siteNotSelected}</Text>
          <Text style={styles.previewSubtext}>{customer?.address ?? strings.preview.customerAddressMissing}</Text>

          <Text style={styles.sectionHeader}>{strings.preview.machineRate}</Text>
          <Text style={styles.previewText}>{machine?.name ?? strings.preview.machineNotSelected}</Text>
          <Text style={styles.previewSubtext}>{machine ? `${machine.code} • ${machine.type}` : strings.preview.machineCodeMissing}</Text>
          <Text style={styles.previewSubtext}>{strings.pdf.hourlyRate}: {formatCurrency(bill.hourlyRate)}</Text>
          <Text style={styles.previewSubtext}>{strings.preview.month}: {bill.monthLabel}</Text>

          <Text style={styles.sectionHeader}>{strings.preview.rows}</Text>
          {bill.entries.length === 0 ? (
            <Text style={styles.previewSubtext}>{strings.preview.noRows}</Text>
          ) : (
            bill.entries.map((entry) => (
              <View key={entry.id} style={styles.previewRow}>
                <View style={styles.previewRowMain}>
                  <Text style={styles.previewText}>{entry.date}</Text>
                  <Text style={styles.previewSubtext}>
                    {entry.startTime} - {entry.endTime} • {strings.pdf.break} {entry.breakMinutes} {strings.bill.minShort}
                  </Text>
                </View>
                <View style={styles.previewRowSide}>
                  <Text style={styles.previewText}>{formatDurationLocalized(entry.totalMinutes, language)}</Text>
                  <Text style={styles.previewAmount}>{formatCurrency(entry.amount)}</Text>
                </View>
              </View>
            ))
          )}

          <Text style={styles.sectionHeader}>{strings.preview.totals}</Text>
          <KeyValueRow label={strings.bill.workTotal} value={formatCurrency(bill.totals.workTotal)} />
          <KeyValueRow label={strings.bill.dieselDeduction} value={formatCurrency(bill.totals.dieselAmount)} />
          <KeyValueRow label={strings.bill.netPayable} value={formatCurrency(bill.totals.netPayable)} highlight />

          <Text style={styles.sectionHeader}>{strings.preview.diesel}</Text>
          <Text style={styles.previewSubtext}>
            {bill.diesel.fromDate} - {bill.diesel.toDate} • {bill.diesel.litres} LTR × {formatCurrency(bill.diesel.ratePerLitre)}
          </Text>

          <Text style={styles.sectionHeader}>{strings.preview.bankDetails}</Text>
          <Text style={styles.previewText}>{bank?.bankName ?? strings.preview.bankNotSelected}</Text>
          <Text style={styles.previewSubtext}>{bank?.accountHolder ?? strings.preview.accountHolderMissing}</Text>
          <Text style={styles.previewSubtext}>{bank ? `${bank.accountNumber} • ${bank.ifsc}` : strings.preview.accountMissing}</Text>
          <Text style={styles.previewSubtext}>{bank ? `${bank.branch} • ${bank.accountType}` : strings.preview.branchMissing}</Text>
        </Surface>

        <ActionButton
          label={isGenerating ? strings.common.generatingPdf : strings.common.generateSharePdf}
          onPress={handleSharePdf}
          disabled={isGenerating}
        />
      </ScreenScrollView>

      <ValidationModal
        visible={showValidationModal}
        title={strings.validation.completeBillFirstTitle}
        description={strings.validation.completeBillFirstDescription}
        items={pdfValidation.missingItems}
        primaryLabel={pdfValidation.needsMasters ? strings.common.openMasters : strings.common.addEntry}
        onPrimaryPress={() => {
          setShowValidationModal(false);
          if (pdfValidation.needsMasters) {
            router.push('/masters');
            return;
          }

          router.push(`/bills/${bill.id}/entry`);
        }}
        secondaryLabel={pdfValidation.needsMasters && pdfValidation.needsEntries ? strings.common.addEntry : undefined}
        closeLabel={strings.common.close}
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
  bannerCard: {
    backgroundColor: '#fff0e5',
    borderColor: '#edc6ab',
    borderWidth: 1,
  },
  bannerTitle: {
    color: '#8d4429',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  bannerText: {
    color: '#7c604e',
    fontSize: 14,
    lineHeight: 21,
  },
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

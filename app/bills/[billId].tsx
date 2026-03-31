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
import { getStrings } from '../../src/i18n/translations';
import { useAppData } from '../../src/store/app-store';
import { formatCurrency, formatDurationLocalized } from '../../src/utils/calculations';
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
    settings: { language },
  } = useAppData();
  const strings = getStrings(language);

  const bill = bills.find((item) => item.id === billId);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const selectedCompany = bill ? companies.find((item) => item.id === bill.companyProfileId) : undefined;
  const selectedCustomer = bill ? customers.find((item) => item.id === bill.customerProfileId) : undefined;
  const selectedMachine = bill ? machines.find((item) => item.id === bill.machineProfileId) : undefined;
  const selectedBank = bill ? banks.find((item) => item.id === bill.bankProfileId) : undefined;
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
            company: selectedCompany,
            customer: selectedCustomer,
            machine: selectedMachine,
            bank: selectedBank,
          }),
    [bill, language, selectedBank, selectedCompany, selectedCustomer, selectedMachine]
  );

  if (!bill) {
    return (
      <ScreenScrollView>
        <EmptyCard title={strings.entry.billNotFoundTitle} description={strings.entry.billNotFoundDescription} />
      </ScreenScrollView>
    );
  }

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
          eyebrow={`${strings.dashboard.billPrefix} #${bill.billNumber}`}
          title={bill.monthLabel}
          description={strings.bill.description}
        />

        <Surface>
          <Text style={styles.blockTitle}>{strings.bill.billDetails}</Text>
          <LabeledInput label={strings.bill.billNumber} value={bill.billNumber} onChangeText={(value) => updateBillMeta(bill.id, { billNumber: value })} placeholder="01" />
          <LabeledInput
            label={strings.bill.billDate}
            value={bill.billDate}
            onChangeText={(value) => updateBillMeta(bill.id, { billDate: value })}
            placeholder="YYYY-MM-DD"
            helperText={strings.bill.billDateHelper}
          />
          <LabeledInput
            label={strings.bill.monthLabel}
            value={bill.monthLabel}
            onChangeText={(value) => updateBillMeta(bill.id, { monthLabel: value })}
            placeholder="December 2025"
          />
          <LabeledInput
            label={strings.bill.hourlyRate}
            value={String(bill.hourlyRate)}
            onChangeText={(value) => updateBillMeta(bill.id, { hourlyRate: parseNumber(value) })}
            placeholder="1200"
            keyboardType="number-pad"
            helperText={strings.bill.hourlyRateHelper}
          />
          <LabeledInput
            label={strings.bill.notes}
            value={bill.notes}
            onChangeText={(value) => updateBillMeta(bill.id, { notes: value })}
            placeholder={strings.bill.notesPlaceholder}
            multiline
          />
        </Surface>

        <Surface>
          <Text style={styles.blockTitle}>{strings.bill.selectMasters}</Text>
          <Text style={styles.blockDescription}>{strings.bill.selectMastersDescription}</Text>

          <Text style={styles.selectionHeading}>{strings.bill.company}</Text>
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

          <Text style={styles.selectionHeading}>{strings.bill.customerSite}</Text>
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

          <Text style={styles.selectionHeading}>{strings.bill.machine}</Text>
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

          <Text style={styles.selectionHeading}>{strings.bill.bank}</Text>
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
            <Text style={styles.warningText}>{strings.bill.selectMastersWarning}</Text>
          ) : null}

          <View style={styles.inlineActions}>
            <ActionButton label={strings.common.openMasters} onPress={() => router.push('/masters')} variant="secondary" />
          </View>
        </Surface>

        <Surface>
          <Text style={styles.blockTitle}>{strings.bill.dailyWorkEntries}</Text>
          <Text style={styles.blockDescription}>{strings.bill.dailyWorkDescription}</Text>

          <View style={styles.inlineActions}>
            <ActionButton label={strings.common.addEntry} onPress={() => router.push(`/bills/${bill.id}/entry`)} />
          </View>

          {bill.entries.length === 0 ? (
            <EmptyCard title={strings.bill.noEntriesTitle} description={strings.bill.noEntriesDescription} />
          ) : (
            bill.entries.map((entry) => (
              <Surface key={entry.id} style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <View>
                    <Text style={styles.entryDate}>{entry.date}</Text>
                    <Text style={styles.entryMeta}>
                      {entry.startTime} - {entry.endTime} • {strings.bill.breakShort} {entry.breakMinutes} {strings.bill.minShort}
                    </Text>
                  </View>
                  <Text style={styles.entryAmount}>{formatCurrency(entry.amount)}</Text>
                </View>

                <KeyValueRow label={strings.bill.duration} value={formatDurationLocalized(entry.totalMinutes, language)} />

                <View style={styles.inlineActions}>
                  <ActionButton label={strings.common.edit} onPress={() => router.push(`/bills/${bill.id}/entry?entryId=${entry.id}`)} variant="secondary" />
                  <ActionButton
                    label={strings.common.delete}
                    onPress={() =>
                      Alert.alert(strings.bill.deleteEntryTitle, `${strings.bill.deleteEntryPrefix} ${entry.date}?`, [
                        { text: strings.common.cancel, style: 'cancel' },
                        { text: strings.common.delete, style: 'destructive', onPress: () => deleteEntry(bill.id, entry.id) },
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
          <Text style={styles.blockTitle}>{strings.bill.dieselDeduction}</Text>
          <LabeledInput
            label={strings.bill.fromDate}
            value={bill.diesel.fromDate}
            onChangeText={(value) => updateBillDiesel(bill.id, { fromDate: value })}
            placeholder="YYYY-MM-DD"
          />
          <LabeledInput
            label={strings.bill.toDate}
            value={bill.diesel.toDate}
            onChangeText={(value) => updateBillDiesel(bill.id, { toDate: value })}
            placeholder="YYYY-MM-DD"
          />
          <LabeledInput
            label={strings.bill.totalLitres}
            value={String(bill.diesel.litres)}
            onChangeText={(value) => updateBillDiesel(bill.id, { litres: parseNumber(value) })}
            placeholder="1335"
            keyboardType="numeric"
          />
          <LabeledInput
            label={strings.bill.ratePerLitre}
            value={String(bill.diesel.ratePerLitre)}
            onChangeText={(value) => updateBillDiesel(bill.id, { ratePerLitre: parseNumber(value) })}
            placeholder="90"
            keyboardType="numeric"
          />
          <KeyValueRow label={strings.bill.dieselAmount} value={formatCurrency(bill.totals.dieselAmount)} highlight />
        </Surface>

        <Surface>
          <Text style={styles.blockTitle}>{strings.bill.billTotals}</Text>
          <KeyValueRow label={strings.bill.selectedCompany} value={selectedCompany?.name ?? strings.common.notSelected} />
          <KeyValueRow label={strings.bill.selectedCustomer} value={selectedCustomer?.name ?? strings.common.notSelected} />
          <KeyValueRow label={strings.bill.selectedMachine} value={selectedMachine?.name ?? strings.common.notSelected} />
          <KeyValueRow label={strings.bill.workTotal} value={formatCurrency(bill.totals.workTotal)} />
          <KeyValueRow label={strings.bill.dieselDeduction} value={formatCurrency(bill.totals.dieselAmount)} />
          <KeyValueRow label={strings.bill.netPayable} value={formatCurrency(bill.totals.netPayable)} highlight />
          <KeyValueRow label={strings.bill.combinedRunningTime} value={formatDurationLocalized(bill.totals.totalMinutes, language)} />
        </Surface>

        <View style={styles.footerActions}>
          <ActionButton label={strings.common.previewPdf} onPress={handlePreviewPress} />
          <ActionButton
            label={strings.bill.deleteBill}
            onPress={() =>
              Alert.alert(strings.bill.deleteBillTitle, strings.bill.deleteBillMessage, [
                { text: strings.common.cancel, style: 'cancel' },
                {
                  text: strings.common.delete,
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
        title={strings.validation.completeBillPreviewTitle}
        description={strings.validation.completeBillPreviewDescription}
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

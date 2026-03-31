import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import {
  ActionButton,
  EmptyCard,
  LabeledInput,
  ScreenScrollView,
  SectionTitle,
  Surface,
} from '../../../src/components/common';
import { getStrings } from '../../../src/i18n/translations';
import { useAppData } from '../../../src/store/app-store';
import { calculateEntry, formatCurrency, formatDurationLocalized } from '../../../src/utils/calculations';
import { getTodayIso } from '../../../src/utils/date';

function readParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

export default function EntryEditorScreen() {
  const params = useLocalSearchParams<{ billId: string; entryId?: string }>();
  const router = useRouter();
  const billId = readParam(params.billId);
  const entryId = readParam(params.entryId);

  const {
    bills,
    upsertEntry,
    deleteEntry,
    settings: { language },
  } = useAppData();
  const strings = getStrings(language);
  const bill = bills.find((item) => item.id === billId);
  const existingEntry = bill?.entries.find((entry) => entry.id === entryId);

  const [date, setDate] = useState(existingEntry?.date ?? getTodayIso());
  const [startTime, setStartTime] = useState(existingEntry?.startTime ?? '09:00');
  const [endTime, setEndTime] = useState(existingEntry?.endTime ?? '18:00');
  const [breakMinutes, setBreakMinutes] = useState(String(existingEntry?.breakMinutes ?? 30));

  const parsedBreakMinutes = Number(breakMinutes.replace(/[^0-9]/g, '')) || 0;
  const calculation = bill
    ? calculateEntry(startTime, endTime, parsedBreakMinutes, bill.hourlyRate)
    : {
        isValid: false as const,
        error: strings.entry.genericBillNotFound,
        totalMinutes: 0,
        displayDuration: '00 HOURS 00 MINUTES',
        amount: 0,
      };

  if (!bill) {
    return (
      <ScreenScrollView>
        <EmptyCard title={strings.entry.billNotFoundTitle} description={strings.entry.billNotFoundDescription} />
      </ScreenScrollView>
    );
  }

  return (
    <ScreenScrollView>
      <SectionTitle
        eyebrow={existingEntry ? strings.entry.updateEyebrow : strings.entry.addEyebrow}
        title={existingEntry ? existingEntry.date : strings.entry.newDailyRow}
        description={strings.entry.description}
      />

      <Surface>
        <Text style={styles.rateText}>{strings.entry.currentHourlyRate}: {formatCurrency(bill.hourlyRate)}</Text>

        <LabeledInput
          label={strings.entry.workDate}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          helperText={strings.entry.workDateHelper}
        />
        <LabeledInput label={strings.entry.startTime} value={startTime} onChangeText={setStartTime} placeholder="09:15" helperText={strings.entry.startTimeHelper} />
        <LabeledInput label={strings.entry.endTime} value={endTime} onChangeText={setEndTime} placeholder="17:45" helperText={strings.entry.endTimeHelper} />
        <LabeledInput label={strings.entry.breakMinutes} value={breakMinutes} onChangeText={setBreakMinutes} placeholder="30" keyboardType="number-pad" />
      </Surface>

      <Surface>
        <Text style={styles.previewTitle}>{strings.entry.liveCalculation}</Text>
        <Text style={styles.previewValue}>{strings.entry.duration}: {formatDurationLocalized(calculation.totalMinutes, language)}</Text>
        <Text style={styles.previewValue}>{strings.entry.amount}: {formatCurrency(calculation.amount)}</Text>
        <Text style={[styles.validationText, calculation.isValid ? styles.validationOk : styles.validationError]}>
          {calculation.isValid ? strings.entry.readyToSave : calculation.error}
        </Text>
      </Surface>

      <View style={styles.actions}>
        <ActionButton
          label={existingEntry ? strings.entry.updateEntry : strings.entry.saveEntry}
          onPress={() => {
            const result = upsertEntry(bill.id, {
              id: existingEntry?.id,
              date,
              startTime,
              endTime,
              breakMinutes: parsedBreakMinutes,
            });

            if (!result.ok) {
              Alert.alert(strings.entry.cannotSaveTitle, result.error);
              return;
            }

            router.back();
          }}
          disabled={!calculation.isValid}
        />

        {existingEntry ? (
          <ActionButton
            label={strings.entry.deleteEntry}
            onPress={() =>
              Alert.alert(strings.entry.deleteEntryTitle, strings.entry.deleteEntryMessage, [
                { text: strings.common.cancel, style: 'cancel' },
                {
                  text: strings.common.delete,
                  style: 'destructive',
                  onPress: () => {
                    deleteEntry(bill.id, existingEntry.id);
                    router.back();
                  },
                },
              ])
            }
            variant="ghost"
          />
        ) : null}
      </View>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  rateText: {
    color: '#685740',
    fontSize: 14,
    marginBottom: 14,
  },
  previewTitle: {
    color: '#221e18',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
  previewValue: {
    color: '#372c22',
    fontSize: 15,
    marginBottom: 8,
  },
  validationText: {
    borderRadius: 16,
    marginTop: 10,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  validationOk: {
    backgroundColor: '#e0f0df',
    color: '#295131',
  },
  validationError: {
    backgroundColor: '#fde4dd',
    color: '#923b27',
  },
  actions: {
    gap: 12,
    marginBottom: 18,
  },
});

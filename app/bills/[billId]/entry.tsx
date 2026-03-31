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
import { useAppData } from '../../../src/store/app-store';
import { calculateEntry, formatCurrency } from '../../../src/utils/calculations';
import { getTodayIso } from '../../../src/utils/date';

function readParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

export default function EntryEditorScreen() {
  const params = useLocalSearchParams<{ billId: string; entryId?: string }>();
  const router = useRouter();
  const billId = readParam(params.billId);
  const entryId = readParam(params.entryId);

  const { bills, upsertEntry, deleteEntry } = useAppData();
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
        error: 'Bill not found.',
        totalMinutes: 0,
        displayDuration: '00 HOURS 00 MINUTES',
        amount: 0,
      };

  if (!bill) {
    return (
      <ScreenScrollView>
        <EmptyCard title="Bill not found" description="Go back to the dashboard and reopen a valid monthly bill." />
      </ScreenScrollView>
    );
  }

  return (
    <ScreenScrollView>
      <SectionTitle
        eyebrow={existingEntry ? 'Update entry' : 'Add entry'}
        title={existingEntry ? existingEntry.date : 'New daily work row'}
        description="Enter date, start time, end time, and break minutes. The app will calculate total running time and amount automatically."
      />

      <Surface>
        <Text style={styles.rateText}>Current hourly rate: {formatCurrency(bill.hourlyRate)}</Text>

        <LabeledInput
          label="Work date"
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          helperText="Use the same ISO date format used across the bill."
        />
        <LabeledInput label="Start time" value={startTime} onChangeText={setStartTime} placeholder="09:15" helperText="Use 24-hour format HH:MM." />
        <LabeledInput label="End time" value={endTime} onChangeText={setEndTime} placeholder="17:45" helperText="Same-day end time only for v1." />
        <LabeledInput label="Break minutes" value={breakMinutes} onChangeText={setBreakMinutes} placeholder="30" keyboardType="number-pad" />
      </Surface>

      <Surface>
        <Text style={styles.previewTitle}>Live calculation</Text>
        <Text style={styles.previewValue}>Duration: {calculation.displayDuration}</Text>
        <Text style={styles.previewValue}>Amount: {formatCurrency(calculation.amount)}</Text>
        <Text style={[styles.validationText, calculation.isValid ? styles.validationOk : styles.validationError]}>
          {calculation.isValid ? 'Ready to save this row.' : calculation.error}
        </Text>
      </Surface>

      <View style={styles.actions}>
        <ActionButton
          label={existingEntry ? 'Update Entry' : 'Save Entry'}
          onPress={() => {
            const result = upsertEntry(bill.id, {
              id: existingEntry?.id,
              date,
              startTime,
              endTime,
              breakMinutes: parsedBreakMinutes,
            });

            if (!result.ok) {
              Alert.alert('Cannot save entry', result.error);
              return;
            }

            router.back();
          }}
          disabled={!calculation.isValid}
        />

        {existingEntry ? (
          <ActionButton
            label="Delete Entry"
            onPress={() =>
              Alert.alert('Delete entry?', 'This daily work row will be removed from the bill.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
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

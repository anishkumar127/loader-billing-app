import type { Bill, BillTotals, DieselSummary, Language, WorkEntry } from '../types';

export function formatCurrency(value: number): string {
  return `Rs. ${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(value || 0))}`;
}

export function formatDuration(totalMinutes: number): string {
  const safeMinutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  return `${String(hours).padStart(2, '0')} HOURS ${String(minutes).padStart(2, '0')} MINUTES`;
}

export function formatDurationLocalized(totalMinutes: number, language: Language): string {
  const safeMinutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;

  if (language === 'hi') {
    return `${String(hours).padStart(2, '0')} घंटे ${String(minutes).padStart(2, '0')} मिनट`;
  }

  return `${String(hours).padStart(2, '0')} HOURS ${String(minutes).padStart(2, '0')} MINUTES`;
}

export function parseTimeToMinutes(time: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  if (!match) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

export function calculateEntry(startTime: string, endTime: string, breakMinutes: number, hourlyRate: number) {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);

  if (start === null || end === null) {
    return {
      isValid: false as const,
      error: 'Start time and end time must be in HH:MM format.',
      totalMinutes: 0,
      displayDuration: formatDuration(0),
      amount: 0,
    };
  }

  if (end <= start) {
    return {
      isValid: false as const,
      error: 'End time must be later than start time. Overnight shifts are not supported in v1.',
      totalMinutes: 0,
      displayDuration: formatDuration(0),
      amount: 0,
    };
  }

  if (breakMinutes < 0) {
    return {
      isValid: false as const,
      error: 'Break minutes cannot be negative.',
      totalMinutes: 0,
      displayDuration: formatDuration(0),
      amount: 0,
    };
  }

  const totalMinutes = end - start - breakMinutes;
  if (totalMinutes <= 0) {
    return {
      isValid: false as const,
      error: 'Break time cannot be equal to or more than the worked time.',
      totalMinutes: 0,
      displayDuration: formatDuration(0),
      amount: 0,
    };
  }

  const amount = Math.round((totalMinutes / 60) * Math.max(0, hourlyRate));

  return {
    isValid: true as const,
    error: '',
    totalMinutes,
    displayDuration: formatDuration(totalMinutes),
    amount,
  };
}

export function calculateDieselAmount(diesel: Pick<DieselSummary, 'litres' | 'ratePerLitre'>): number {
  return Math.round(Math.max(0, diesel.litres) * Math.max(0, diesel.ratePerLitre));
}

export function calculateBillTotals(entries: WorkEntry[], diesel: DieselSummary): BillTotals {
  const totalMinutes = entries.reduce((sum, entry) => sum + entry.totalMinutes, 0);
  const workTotal = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const dieselAmount = calculateDieselAmount(diesel);

  return {
    totalMinutes,
    displayDuration: formatDuration(totalMinutes),
    workTotal,
    dieselAmount,
    netPayable: workTotal - dieselAmount,
  };
}

export function syncEntry(entry: WorkEntry, hourlyRate: number): WorkEntry {
  const calculation = calculateEntry(entry.startTime, entry.endTime, entry.breakMinutes, hourlyRate);
  return {
    ...entry,
    totalMinutes: calculation.totalMinutes,
    displayDuration: calculation.displayDuration,
    amount: calculation.amount,
  };
}

export function syncBill(bill: Bill): Bill {
  const entries = [...bill.entries]
    .map((entry) => syncEntry(entry, bill.hourlyRate))
    .sort((left, right) => {
      const dateCompare = left.date.localeCompare(right.date);
      if (dateCompare !== 0) {
        return dateCompare;
      }

      return left.startTime.localeCompare(right.startTime);
    });

  const diesel = {
    ...bill.diesel,
    amount: calculateDieselAmount(bill.diesel),
  };

  return {
    ...bill,
    entries,
    diesel,
    totals: calculateBillTotals(entries, diesel),
  };
}

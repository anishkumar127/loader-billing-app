import { describe, expect, it } from 'vitest';

import { calculateBillTotals, calculateDieselAmount, calculateEntry, formatDuration, parseTimeToMinutes } from './calculations';
import type { DieselSummary, WorkEntry } from '../types';

describe('billing calculations', () => {
  it('parses time strings into minutes', () => {
    expect(parseTimeToMinutes('09:15')).toBe(555);
    expect(parseTimeToMinutes('23:59')).toBe(1439);
    expect(parseTimeToMinutes('25:10')).toBeNull();
  });

  it('calculates a normal same-day entry with default break', () => {
    const result = calculateEntry('09:15', '17:45', 30, 1200);

    expect(result.isValid).toBe(true);
    expect(result.totalMinutes).toBe(480);
    expect(result.displayDuration).toBe('08 HOURS 00 MINUTES');
    expect(result.amount).toBe(9600);
  });

  it('blocks entries where break exceeds the worked duration', () => {
    const result = calculateEntry('09:00', '09:20', 30, 1200);

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Break time');
  });

  it('calculates diesel deduction and bill totals', () => {
    const entries: WorkEntry[] = [
      {
        id: 'entry-1',
        date: '2026-03-01',
        startTime: '09:00',
        endTime: '17:30',
        breakMinutes: 30,
        totalMinutes: 480,
        displayDuration: '08 HOURS 00 MINUTES',
        amount: 9600,
      },
      {
        id: 'entry-2',
        date: '2026-03-02',
        startTime: '09:00',
        endTime: '18:00',
        breakMinutes: 30,
        totalMinutes: 510,
        displayDuration: '08 HOURS 30 MINUTES',
        amount: 10200,
      },
    ];

    const diesel: DieselSummary = {
      fromDate: '2026-03-01',
      toDate: '2026-03-31',
      litres: 100,
      ratePerLitre: 90,
      amount: 9000,
    };

    expect(calculateDieselAmount(diesel)).toBe(9000);

    const totals = calculateBillTotals(entries, diesel);
    expect(totals.totalMinutes).toBe(990);
    expect(totals.displayDuration).toBe(formatDuration(990));
    expect(totals.workTotal).toBe(19800);
    expect(totals.dieselAmount).toBe(9000);
    expect(totals.netPayable).toBe(10800);
  });
});

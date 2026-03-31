import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import type {
  AppState,
  BankProfile,
  Bill,
  CompanyProfile,
  CustomerProfile,
  DieselSummary,
  EntryDraft,
  MachineProfile,
  WorkEntry,
} from '../types';
import { calculateEntry, syncBill } from '../utils/calculations';
import { getCurrentMonthLabel, getMonthRange, getTodayIso } from '../utils/date';
import { createId } from '../utils/id';

const STORAGE_KEY = '@loader-billing/state-v1';

interface SaveResult {
  ok: boolean;
  error?: string;
}

interface AppDataContextValue extends AppState {
  isHydrated: boolean;
  createBill: () => string;
  updateBillMeta: (
    billId: string,
    patch: Partial<
      Pick<
        Bill,
        | 'billNumber'
        | 'billDate'
        | 'monthLabel'
        | 'hourlyRate'
        | 'companyProfileId'
        | 'customerProfileId'
        | 'machineProfileId'
        | 'bankProfileId'
        | 'notes'
      >
    >
  ) => void;
  updateBillDiesel: (billId: string, patch: Partial<Omit<DieselSummary, 'amount'>>) => void;
  upsertEntry: (billId: string, draft: EntryDraft) => SaveResult;
  deleteEntry: (billId: string, entryId: string) => void;
  deleteBill: (billId: string) => void;
  saveCompany: (company: Omit<CompanyProfile, 'id'>, companyId?: string) => void;
  saveCustomer: (customer: Omit<CustomerProfile, 'id'>, customerId?: string) => void;
  saveMachine: (machine: Omit<MachineProfile, 'id'>, machineId?: string) => void;
  saveBank: (bank: Omit<BankProfile, 'id'>, bankId?: string) => void;
  deleteCompany: (companyId: string) => void;
  deleteCustomer: (customerId: string) => void;
  deleteMachine: (machineId: string) => void;
  deleteBank: (bankId: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

function createSeedState(): AppState {
  return {
    companies: [
      {
        id: createId('company'),
        name: 'Sachin Enterprises',
        address: 'Chak 4 G, Village Kalyan, Sriganganagar, Rajasthan - 335001',
        phone: '7031629000',
        gst: 'Loader billing profile',
        notes: '',
      },
    ],
    customers: [
      {
        id: createId('customer'),
        name: 'DR. S.S. Tanta MCH & RC',
        siteName: 'Jan Sewa Hospital',
        address: 'Sriganganagar, Rajasthan',
        contactPerson: '',
        phone: '',
        notes: '',
      },
    ],
    machines: [
      {
        id: createId('machine'),
        name: 'Loader',
        code: 'LDR-01',
        type: 'Mitti / material shifting',
        registrationNumber: '',
        notes: '',
      },
    ],
    banks: [
      {
        id: createId('bank'),
        bankName: 'State Bank of India',
        accountHolder: 'Sachin Kumar S/O Richhpal',
        accountNumber: '61322789379',
        ifsc: 'SBIN0031570',
        branch: '',
        accountType: 'Saving Account',
      },
    ],
    bills: [],
    settings: {
      nextBillSequence: 1,
    },
  };
}

function createEmptyBill(
  sequence: number,
  defaults: Pick<AppState, 'companies' | 'customers' | 'machines' | 'banks'>
): Bill {
  const monthRange = getMonthRange();
  const now = new Date().toISOString();

  return syncBill({
    id: createId('bill'),
    billNumber: String(sequence).padStart(2, '0'),
    billDate: getTodayIso(),
    monthLabel: getCurrentMonthLabel(),
    hourlyRate: 1200,
    companyProfileId: defaults.companies[0]?.id,
    customerProfileId: defaults.customers[0]?.id,
    machineProfileId: defaults.machines[0]?.id,
    bankProfileId: defaults.banks[0]?.id,
    notes: '',
    entries: [],
    diesel: {
      fromDate: monthRange.start,
      toDate: monthRange.end,
      litres: 0,
      ratePerLitre: 90,
      amount: 0,
    },
    totals: {
      totalMinutes: 0,
      displayDuration: '00 HOURS 00 MINUTES',
      workTotal: 0,
      dieselAmount: 0,
      netPayable: 0,
    },
    createdAt: now,
    updatedAt: now,
  });
}

function normalizeState(rawState: AppState): AppState {
  const bills = rawState.bills
    .map((bill) => syncBill(bill))
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));

  const nextBillSequence = bills.reduce((currentMax, bill) => {
    const parsed = Number(bill.billNumber);
    return Number.isFinite(parsed) ? Math.max(currentMax, parsed + 1) : currentMax;
  }, rawState.settings?.nextBillSequence ?? 1);

  return {
    ...rawState,
    bills,
    settings: {
      nextBillSequence,
    },
  };
}

function updateBillCollection(bills: Bill[], billId: string, updater: (bill: Bill) => Bill): Bill[] {
  return bills
    .map((bill) => (bill.id === billId ? updater(bill) : bill))
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(createSeedState());
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    async function loadState() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (!stored) {
          setState(createSeedState());
          setIsHydrated(true);
          return;
        }

        setState(normalizeState(JSON.parse(stored) as AppState));
      } catch {
        setState(createSeedState());
      } finally {
        setIsHydrated(true);
      }
    }

    void loadState();
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [isHydrated, state]);

  const value: AppDataContextValue = {
    ...state,
    isHydrated,
    createBill: () => {
      const bill = createEmptyBill(state.settings.nextBillSequence, state);

      setState((current) => ({
        ...current,
        bills: [bill, ...current.bills],
        settings: {
          nextBillSequence: current.settings.nextBillSequence + 1,
        },
      }));

      return bill.id;
    },
    updateBillMeta: (billId, patch) => {
      setState((current) => ({
        ...current,
        bills: updateBillCollection(current.bills, billId, (bill) =>
          syncBill({
            ...bill,
            ...patch,
            updatedAt: new Date().toISOString(),
          })
        ),
      }));
    },
    updateBillDiesel: (billId, patch) => {
      setState((current) => ({
        ...current,
        bills: updateBillCollection(current.bills, billId, (bill) =>
          syncBill({
            ...bill,
            diesel: {
              ...bill.diesel,
              ...patch,
            },
            updatedAt: new Date().toISOString(),
          })
        ),
      }));
    },
    upsertEntry: (billId, draft) => {
      const bill = state.bills.find((item) => item.id === billId);
      if (!bill) {
        return { ok: false, error: 'Bill not found.' };
      }

      const calculation = calculateEntry(draft.startTime, draft.endTime, draft.breakMinutes, bill.hourlyRate);
      if (!calculation.isValid) {
        return { ok: false, error: calculation.error };
      }

      const nextEntry: WorkEntry = {
        id: draft.id ?? createId('entry'),
        date: draft.date,
        startTime: draft.startTime,
        endTime: draft.endTime,
        breakMinutes: draft.breakMinutes,
        totalMinutes: calculation.totalMinutes,
        displayDuration: calculation.displayDuration,
        amount: calculation.amount,
      };

      setState((current) => ({
        ...current,
        bills: updateBillCollection(current.bills, billId, (currentBill) =>
          syncBill({
            ...currentBill,
            entries: currentBill.entries.some((entry) => entry.id === nextEntry.id)
              ? currentBill.entries.map((entry) => (entry.id === nextEntry.id ? nextEntry : entry))
              : [...currentBill.entries, nextEntry],
            updatedAt: new Date().toISOString(),
          })
        ),
      }));

      return { ok: true };
    },
    deleteEntry: (billId, entryId) => {
      setState((current) => ({
        ...current,
        bills: updateBillCollection(current.bills, billId, (bill) =>
          syncBill({
            ...bill,
            entries: bill.entries.filter((entry) => entry.id !== entryId),
            updatedAt: new Date().toISOString(),
          })
        ),
      }));
    },
    deleteBill: (billId) => {
      setState((current) => ({
        ...current,
        bills: current.bills.filter((bill) => bill.id !== billId),
      }));
    },
    saveCompany: (company, companyId) => {
      setState((current) => ({
        ...current,
        companies: companyId
          ? current.companies.map((item) => (item.id === companyId ? { ...item, ...company, id: companyId } : item))
          : [{ ...company, id: createId('company') }, ...current.companies],
      }));
    },
    saveCustomer: (customer, customerId) => {
      setState((current) => ({
        ...current,
        customers: customerId
          ? current.customers.map((item) => (item.id === customerId ? { ...item, ...customer, id: customerId } : item))
          : [{ ...customer, id: createId('customer') }, ...current.customers],
      }));
    },
    saveMachine: (machine, machineId) => {
      setState((current) => ({
        ...current,
        machines: machineId
          ? current.machines.map((item) => (item.id === machineId ? { ...item, ...machine, id: machineId } : item))
          : [{ ...machine, id: createId('machine') }, ...current.machines],
      }));
    },
    saveBank: (bank, bankId) => {
      setState((current) => ({
        ...current,
        banks: bankId
          ? current.banks.map((item) => (item.id === bankId ? { ...item, ...bank, id: bankId } : item))
          : [{ ...bank, id: createId('bank') }, ...current.banks],
      }));
    },
    deleteCompany: (companyId) => {
      setState((current) => ({
        ...current,
        companies: current.companies.filter((company) => company.id !== companyId),
        bills: current.bills.map((bill) =>
          bill.companyProfileId === companyId ? { ...bill, companyProfileId: undefined } : bill
        ),
      }));
    },
    deleteCustomer: (customerId) => {
      setState((current) => ({
        ...current,
        customers: current.customers.filter((customer) => customer.id !== customerId),
        bills: current.bills.map((bill) =>
          bill.customerProfileId === customerId ? { ...bill, customerProfileId: undefined } : bill
        ),
      }));
    },
    deleteMachine: (machineId) => {
      setState((current) => ({
        ...current,
        machines: current.machines.filter((machine) => machine.id !== machineId),
        bills: current.bills.map((bill) =>
          bill.machineProfileId === machineId ? { ...bill, machineProfileId: undefined } : bill
        ),
      }));
    },
    deleteBank: (bankId) => {
      setState((current) => ({
        ...current,
        banks: current.banks.filter((bank) => bank.id !== bankId),
        bills: current.bills.map((bill) =>
          bill.bankProfileId === bankId ? { ...bill, bankProfileId: undefined } : bill
        ),
      }));
    },
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }

  return context;
}

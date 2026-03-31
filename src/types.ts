export type Identifier = string;
export type Language = 'en' | 'hi';

export interface CompanyProfile {
  id: Identifier;
  name: string;
  address: string;
  phone: string;
  gst?: string;
  notes?: string;
}

export interface CustomerProfile {
  id: Identifier;
  name: string;
  siteName: string;
  address: string;
  contactPerson?: string;
  phone?: string;
  notes?: string;
}

export interface MachineProfile {
  id: Identifier;
  name: string;
  code: string;
  type: string;
  registrationNumber?: string;
  notes?: string;
}

export interface BankProfile {
  id: Identifier;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  accountType: string;
}

export interface WorkEntry {
  id: Identifier;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  totalMinutes: number;
  displayDuration: string;
  amount: number;
}

export interface DieselSummary {
  fromDate: string;
  toDate: string;
  litres: number;
  ratePerLitre: number;
  amount: number;
}

export interface BillTotals {
  totalMinutes: number;
  displayDuration: string;
  workTotal: number;
  dieselAmount: number;
  netPayable: number;
}

export interface Bill {
  id: Identifier;
  billNumber: string;
  billDate: string;
  monthLabel: string;
  hourlyRate: number;
  companyProfileId?: Identifier;
  customerProfileId?: Identifier;
  machineProfileId?: Identifier;
  bankProfileId?: Identifier;
  notes: string;
  entries: WorkEntry[];
  diesel: DieselSummary;
  totals: BillTotals;
  createdAt: string;
  updatedAt: string;
}

export interface AppState {
  companies: CompanyProfile[];
  customers: CustomerProfile[];
  machines: MachineProfile[];
  banks: BankProfile[];
  bills: Bill[];
  settings: {
    nextBillSequence: number;
    language: Language;
  };
}

export interface EntryDraft {
  id?: Identifier;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
}

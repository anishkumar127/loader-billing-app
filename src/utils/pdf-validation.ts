import { getStrings } from '../i18n/translations';
import type { BankProfile, Bill, CompanyProfile, CustomerProfile, Language, MachineProfile } from '../types';

export interface PdfValidationResult {
  isValid: boolean;
  missingItems: string[];
  needsMasters: boolean;
  needsEntries: boolean;
}

interface PdfValidationInput {
  bill: Bill;
  language: Language;
  company?: CompanyProfile;
  customer?: CustomerProfile;
  machine?: MachineProfile;
  bank?: BankProfile;
}

function hasText(value: string | undefined): boolean {
  return Boolean(value?.trim());
}

export function validateBillForPdf({ bill, language, company, customer, machine, bank }: PdfValidationInput): PdfValidationResult {
  const strings = getStrings(language);
  const missingItems: string[] = [];
  let needsMasters = false;
  let needsEntries = false;

  if (!company) {
    missingItems.push(strings.validation.missingCompanySelect);
    needsMasters = true;
  } else if (!hasText(company.name) || !hasText(company.address)) {
    missingItems.push(strings.validation.missingCompanyFields);
    needsMasters = true;
  }

  if (!customer) {
    missingItems.push(strings.validation.missingCustomerSelect);
    needsMasters = true;
  } else if (!hasText(customer.name) || !hasText(customer.siteName)) {
    missingItems.push(strings.validation.missingCustomerFields);
    needsMasters = true;
  }

  if (!machine) {
    missingItems.push(strings.validation.missingMachineSelect);
    needsMasters = true;
  } else if (!hasText(machine.name) || !hasText(machine.code) || !hasText(machine.type)) {
    missingItems.push(strings.validation.missingMachineFields);
    needsMasters = true;
  }

  if (!bank) {
    missingItems.push(strings.validation.missingBankSelect);
    needsMasters = true;
  } else if (!hasText(bank.bankName) || !hasText(bank.accountHolder) || !hasText(bank.accountNumber) || !hasText(bank.ifsc)) {
    missingItems.push(strings.validation.missingBankFields);
    needsMasters = true;
  }

  if (bill.entries.length < 1) {
    missingItems.push(strings.validation.missingEntries);
    needsEntries = true;
  }

  return {
    isValid: missingItems.length === 0,
    missingItems,
    needsMasters,
    needsEntries,
  };
}

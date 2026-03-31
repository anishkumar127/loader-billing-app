import type { BankProfile, Bill, CompanyProfile, CustomerProfile, MachineProfile } from '../types';

export interface PdfValidationResult {
  isValid: boolean;
  missingItems: string[];
  needsMasters: boolean;
  needsEntries: boolean;
}

interface PdfValidationInput {
  bill: Bill;
  company?: CompanyProfile;
  customer?: CustomerProfile;
  machine?: MachineProfile;
  bank?: BankProfile;
}

function hasText(value: string | undefined): boolean {
  return Boolean(value?.trim());
}

export function validateBillForPdf({ bill, company, customer, machine, bank }: PdfValidationInput): PdfValidationResult {
  const missingItems: string[] = [];
  let needsMasters = false;
  let needsEntries = false;

  if (!company) {
    missingItems.push('Add and select a company profile.');
    needsMasters = true;
  } else if (!hasText(company.name) || !hasText(company.address)) {
    missingItems.push('Complete the company name and address.');
    needsMasters = true;
  }

  if (!customer) {
    missingItems.push('Add and select a customer / site profile.');
    needsMasters = true;
  } else if (!hasText(customer.name) || !hasText(customer.siteName)) {
    missingItems.push('Complete the customer name and site details.');
    needsMasters = true;
  }

  if (!machine) {
    missingItems.push('Add and select a machine profile.');
    needsMasters = true;
  } else if (!hasText(machine.name) || !hasText(machine.code) || !hasText(machine.type)) {
    missingItems.push('Complete the machine name, code, and type.');
    needsMasters = true;
  }

  if (!bank) {
    missingItems.push('Add and select a bank profile.');
    needsMasters = true;
  } else if (!hasText(bank.bankName) || !hasText(bank.accountHolder) || !hasText(bank.accountNumber) || !hasText(bank.ifsc)) {
    missingItems.push('Complete the bank name, account holder, account number, and IFSC.');
    needsMasters = true;
  }

  if (bill.entries.length < 1) {
    missingItems.push('Add at least 1 work entry before previewing the PDF.');
    needsEntries = true;
  }

  return {
    isValid: missingItems.length === 0,
    missingItems,
    needsMasters,
    needsEntries,
  };
}

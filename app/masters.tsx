import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { ScreenScrollView, SectionTitle, Surface } from '../src/components/common';
import { MasterManagerSection, type MasterFieldConfig, type MasterItemSummary } from '../src/components/master-manager-section';
import { useAppData } from '../src/store/app-store';

type FormState = Record<string, string>;

const COMPANY_FIELDS: MasterFieldConfig[] = [
  { key: 'name', label: 'Company name', placeholder: 'Sachin Enterprises' },
  { key: 'address', label: 'Address', placeholder: 'Full company address', multiline: true },
  { key: 'phone', label: 'Phone', placeholder: '7031629000', keyboardType: 'phone-pad' },
  { key: 'gst', label: 'GST or notes', placeholder: 'Optional GST / notes' },
];

const CUSTOMER_FIELDS: MasterFieldConfig[] = [
  { key: 'name', label: 'Customer / party', placeholder: 'DR. S.S. Tanta MCH & RC' },
  { key: 'siteName', label: 'Site / project', placeholder: 'Jan Sewa Hospital' },
  { key: 'address', label: 'Address', placeholder: 'Project location', multiline: true },
  { key: 'contactPerson', label: 'Contact person', placeholder: 'Optional contact' },
  { key: 'phone', label: 'Phone', placeholder: 'Optional phone', keyboardType: 'phone-pad' },
];

const MACHINE_FIELDS: MasterFieldConfig[] = [
  { key: 'name', label: 'Machine name', placeholder: 'Loader' },
  { key: 'code', label: 'Machine code', placeholder: 'LDR-01' },
  { key: 'type', label: 'Machine type', placeholder: 'Mitti / material shifting' },
  { key: 'registrationNumber', label: 'Registration', placeholder: 'Optional registration' },
];

const BANK_FIELDS: MasterFieldConfig[] = [
  { key: 'bankName', label: 'Bank name', placeholder: 'State Bank of India' },
  { key: 'accountHolder', label: 'Account holder', placeholder: 'Account holder name' },
  { key: 'accountNumber', label: 'Account number', placeholder: '61322789379', keyboardType: 'number-pad' },
  { key: 'ifsc', label: 'IFSC', placeholder: 'SBIN0031570' },
  { key: 'branch', label: 'Branch', placeholder: 'Branch name' },
  { key: 'accountType', label: 'Account type', placeholder: 'Saving account' },
];

function createCompanyForm(values?: Partial<FormState>): FormState {
  return { name: values?.name ?? '', address: values?.address ?? '', phone: values?.phone ?? '', gst: values?.gst ?? '' };
}

function createCustomerForm(values?: Partial<FormState>): FormState {
  return {
    name: values?.name ?? '',
    siteName: values?.siteName ?? '',
    address: values?.address ?? '',
    contactPerson: values?.contactPerson ?? '',
    phone: values?.phone ?? '',
  };
}

function createMachineForm(values?: Partial<FormState>): FormState {
  return {
    name: values?.name ?? '',
    code: values?.code ?? '',
    type: values?.type ?? '',
    registrationNumber: values?.registrationNumber ?? '',
  };
}

function createBankForm(values?: Partial<FormState>): FormState {
  return {
    bankName: values?.bankName ?? '',
    accountHolder: values?.accountHolder ?? '',
    accountNumber: values?.accountNumber ?? '',
    ifsc: values?.ifsc ?? '',
    branch: values?.branch ?? '',
    accountType: values?.accountType ?? '',
  };
}

export default function MastersScreen() {
  const {
    companies,
    customers,
    machines,
    banks,
    saveCompany,
    saveCustomer,
    saveMachine,
    saveBank,
    deleteCompany,
    deleteCustomer,
    deleteMachine,
    deleteBank,
  } = useAppData();

  const [companyForm, setCompanyForm] = useState<FormState>(createCompanyForm());
  const [customerForm, setCustomerForm] = useState<FormState>(createCustomerForm());
  const [machineForm, setMachineForm] = useState<FormState>(createMachineForm());
  const [bankForm, setBankForm] = useState<FormState>(createBankForm());

  const [editingCompanyId, setEditingCompanyId] = useState<string | undefined>();
  const [editingCustomerId, setEditingCustomerId] = useState<string | undefined>();
  const [editingMachineId, setEditingMachineId] = useState<string | undefined>();
  const [editingBankId, setEditingBankId] = useState<string | undefined>();

  const confirmDelete = (message: string, onConfirm: () => void) => {
    Alert.alert('Delete item?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: onConfirm },
    ]);
  };

  const companyItems: MasterItemSummary[] = companies.map((company) => ({
    id: company.id,
    title: company.name,
    lines: [company.address, company.phone || 'No phone saved', company.gst || 'No GST / notes'],
  }));

  const customerItems: MasterItemSummary[] = customers.map((customer) => ({
    id: customer.id,
    title: customer.name,
    lines: [customer.siteName, customer.address, customer.phone || customer.contactPerson || 'No contact saved'],
  }));

  const machineItems: MasterItemSummary[] = machines.map((machine) => ({
    id: machine.id,
    title: machine.name,
    lines: [machine.code, machine.type, machine.registrationNumber || 'No registration saved'],
  }));

  const bankItems: MasterItemSummary[] = banks.map((bank) => ({
    id: bank.id,
    title: bank.bankName,
    lines: [bank.accountHolder, bank.accountNumber, `${bank.ifsc} • ${bank.accountType}`],
  }));

  return (
    <ScreenScrollView>
      <SectionTitle
        eyebrow="Reusable profiles"
        title="Manage company, customer, machine, and bank masters"
        description="Every new bill can select from these saved profiles instead of typing the same details again."
      />

      <Surface>
        <Text style={styles.tipText}>
          Tip: sample company, customer, machine, and bank data is already seeded from your invoice reference. Edit it here whenever details change.
        </Text>

        <MasterManagerSection
          title="Company profile"
          description="Owner / billing company details shown in the PDF header."
          items={companyItems}
          fields={COMPANY_FIELDS}
          values={companyForm}
          submitLabel={editingCompanyId ? 'Update Company' : 'Add Company'}
          emptyText="No company profile saved yet."
          onChange={(key, value) => setCompanyForm((current) => ({ ...current, [key]: value }))}
          onSubmit={() => {
            if (!companyForm.name.trim() || !companyForm.address.trim()) {
              Alert.alert('Missing details', 'Company name and address are required.');
              return;
            }

            saveCompany(
              {
                name: companyForm.name.trim(),
                address: companyForm.address.trim(),
                phone: companyForm.phone.trim(),
                gst: companyForm.gst.trim(),
                notes: '',
              },
              editingCompanyId
            );
            setCompanyForm(createCompanyForm());
            setEditingCompanyId(undefined);
          }}
          onCancel={
            editingCompanyId
              ? () => {
                  setCompanyForm(createCompanyForm());
                  setEditingCompanyId(undefined);
                }
              : undefined
          }
          onEdit={(id) => {
            const company = companies.find((item) => item.id === id);
            if (!company) {
              return;
            }

            setEditingCompanyId(company.id);
            setCompanyForm(createCompanyForm({ name: company.name, address: company.address, phone: company.phone, gst: company.gst }));
          }}
          onDelete={(id) => confirmDelete('This company profile will be removed from the master list.', () => deleteCompany(id))}
        />

        <MasterManagerSection
          title="Customer / site"
          description="Party, project, and site details shown in each monthly bill."
          items={customerItems}
          fields={CUSTOMER_FIELDS}
          values={customerForm}
          submitLabel={editingCustomerId ? 'Update Customer' : 'Add Customer'}
          emptyText="No customer / site profile saved yet."
          onChange={(key, value) => setCustomerForm((current) => ({ ...current, [key]: value }))}
          onSubmit={() => {
            if (!customerForm.name.trim() || !customerForm.siteName.trim()) {
              Alert.alert('Missing details', 'Customer / party name and site name are required.');
              return;
            }

            saveCustomer(
              {
                name: customerForm.name.trim(),
                siteName: customerForm.siteName.trim(),
                address: customerForm.address.trim(),
                contactPerson: customerForm.contactPerson.trim(),
                phone: customerForm.phone.trim(),
                notes: '',
              },
              editingCustomerId
            );
            setCustomerForm(createCustomerForm());
            setEditingCustomerId(undefined);
          }}
          onCancel={
            editingCustomerId
              ? () => {
                  setCustomerForm(createCustomerForm());
                  setEditingCustomerId(undefined);
                }
              : undefined
          }
          onEdit={(id) => {
            const customer = customers.find((item) => item.id === id);
            if (!customer) {
              return;
            }

            setEditingCustomerId(customer.id);
            setCustomerForm(
              createCustomerForm({
                name: customer.name,
                siteName: customer.siteName,
                address: customer.address,
                contactPerson: customer.contactPerson,
                phone: customer.phone,
              })
            );
          }}
          onDelete={(id) => confirmDelete('This customer / site will be removed from the master list.', () => deleteCustomer(id))}
        />

        <MasterManagerSection
          title="Machine profile"
          description="Machine identity used in the bill header and working summary."
          items={machineItems}
          fields={MACHINE_FIELDS}
          values={machineForm}
          submitLabel={editingMachineId ? 'Update Machine' : 'Add Machine'}
          emptyText="No machine profile saved yet."
          onChange={(key, value) => setMachineForm((current) => ({ ...current, [key]: value }))}
          onSubmit={() => {
            if (!machineForm.name.trim() || !machineForm.code.trim()) {
              Alert.alert('Missing details', 'Machine name and machine code are required.');
              return;
            }

            saveMachine(
              {
                name: machineForm.name.trim(),
                code: machineForm.code.trim(),
                type: machineForm.type.trim(),
                registrationNumber: machineForm.registrationNumber.trim(),
                notes: '',
              },
              editingMachineId
            );
            setMachineForm(createMachineForm());
            setEditingMachineId(undefined);
          }}
          onCancel={
            editingMachineId
              ? () => {
                  setMachineForm(createMachineForm());
                  setEditingMachineId(undefined);
                }
              : undefined
          }
          onEdit={(id) => {
            const machine = machines.find((item) => item.id === id);
            if (!machine) {
              return;
            }

            setEditingMachineId(machine.id);
            setMachineForm(
              createMachineForm({
                name: machine.name,
                code: machine.code,
                type: machine.type,
                registrationNumber: machine.registrationNumber,
              })
            );
          }}
          onDelete={(id) => confirmDelete('This machine profile will be removed from the master list.', () => deleteMachine(id))}
        />

        <MasterManagerSection
          title="Bank profile"
          description="Saved bank details printed at the bottom of the A4 PDF invoice."
          items={bankItems}
          fields={BANK_FIELDS}
          values={bankForm}
          submitLabel={editingBankId ? 'Update Bank' : 'Add Bank'}
          emptyText="No bank profile saved yet."
          onChange={(key, value) => setBankForm((current) => ({ ...current, [key]: value }))}
          onSubmit={() => {
            if (!bankForm.bankName.trim() || !bankForm.accountHolder.trim() || !bankForm.accountNumber.trim()) {
              Alert.alert('Missing details', 'Bank name, account holder, and account number are required.');
              return;
            }

            saveBank(
              {
                bankName: bankForm.bankName.trim(),
                accountHolder: bankForm.accountHolder.trim(),
                accountNumber: bankForm.accountNumber.trim(),
                ifsc: bankForm.ifsc.trim(),
                branch: bankForm.branch.trim(),
                accountType: bankForm.accountType.trim(),
              },
              editingBankId
            );
            setBankForm(createBankForm());
            setEditingBankId(undefined);
          }}
          onCancel={
            editingBankId
              ? () => {
                  setBankForm(createBankForm());
                  setEditingBankId(undefined);
                }
              : undefined
          }
          onEdit={(id) => {
            const bank = banks.find((item) => item.id === id);
            if (!bank) {
              return;
            }

            setEditingBankId(bank.id);
            setBankForm(
              createBankForm({
                bankName: bank.bankName,
                accountHolder: bank.accountHolder,
                accountNumber: bank.accountNumber,
                ifsc: bank.ifsc,
                branch: bank.branch,
                accountType: bank.accountType,
              })
            );
          }}
          onDelete={(id) => confirmDelete('This bank profile will be removed from the master list.', () => deleteBank(id))}
        />
      </Surface>
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  tipText: {
    color: '#6f644e',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
  },
});

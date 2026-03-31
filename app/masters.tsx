import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { ScreenScrollView, SectionTitle, Surface } from '../src/components/common';
import { getStrings } from '../src/i18n/translations';
import { MasterManagerSection, type MasterFieldConfig, type MasterItemSummary } from '../src/components/master-manager-section';
import { useAppData } from '../src/store/app-store';

type FormState = Record<string, string>;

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
    settings: { language },
  } = useAppData();
  const strings = getStrings(language);

  const companyFields: MasterFieldConfig[] = [
    { key: 'name', label: strings.masters.companyName, placeholder: strings.masters.companyPlaceholder },
    { key: 'address', label: strings.masters.address, placeholder: strings.masters.addressPlaceholder, multiline: true },
    { key: 'phone', label: strings.masters.phone, placeholder: strings.masters.phonePlaceholder, keyboardType: 'phone-pad' },
    { key: 'gst', label: strings.masters.gstNotes, placeholder: strings.masters.gstPlaceholder },
  ];

  const customerFields: MasterFieldConfig[] = [
    { key: 'name', label: strings.masters.customerParty, placeholder: strings.masters.customerPlaceholder },
    { key: 'siteName', label: strings.masters.siteProject, placeholder: strings.masters.sitePlaceholder },
    { key: 'address', label: strings.masters.address, placeholder: strings.masters.projectAddressPlaceholder, multiline: true },
    { key: 'contactPerson', label: strings.masters.contactPerson, placeholder: strings.masters.contactPlaceholder },
    { key: 'phone', label: strings.masters.phone, placeholder: strings.masters.phonePlaceholder, keyboardType: 'phone-pad' },
  ];

  const machineFields: MasterFieldConfig[] = [
    { key: 'name', label: strings.masters.machineName, placeholder: strings.masters.machineNamePlaceholder },
    { key: 'code', label: strings.masters.machineCode, placeholder: strings.masters.machineCodePlaceholder },
    { key: 'type', label: strings.masters.machineType, placeholder: strings.masters.machineTypePlaceholder },
    { key: 'registrationNumber', label: strings.masters.registration, placeholder: strings.masters.registrationPlaceholder },
  ];

  const bankFields: MasterFieldConfig[] = [
    { key: 'bankName', label: strings.masters.bankName, placeholder: strings.masters.bankNamePlaceholder },
    { key: 'accountHolder', label: strings.masters.accountHolder, placeholder: strings.masters.accountHolderPlaceholder },
    { key: 'accountNumber', label: strings.masters.accountNumber, placeholder: strings.masters.accountNumberPlaceholder, keyboardType: 'number-pad' },
    { key: 'ifsc', label: strings.masters.ifsc, placeholder: strings.masters.ifscPlaceholder },
    { key: 'branch', label: strings.masters.branch, placeholder: strings.masters.branchPlaceholder },
    { key: 'accountType', label: strings.masters.accountType, placeholder: strings.masters.accountTypePlaceholder },
  ];

  const [companyForm, setCompanyForm] = useState<FormState>(createCompanyForm());
  const [customerForm, setCustomerForm] = useState<FormState>(createCustomerForm());
  const [machineForm, setMachineForm] = useState<FormState>(createMachineForm());
  const [bankForm, setBankForm] = useState<FormState>(createBankForm());

  const [editingCompanyId, setEditingCompanyId] = useState<string | undefined>();
  const [editingCustomerId, setEditingCustomerId] = useState<string | undefined>();
  const [editingMachineId, setEditingMachineId] = useState<string | undefined>();
  const [editingBankId, setEditingBankId] = useState<string | undefined>();

  const confirmDelete = (message: string, onConfirm: () => void) => {
    Alert.alert(strings.masters.deleteTitle, message, [
      { text: strings.common.cancel, style: 'cancel' },
      { text: strings.common.delete, style: 'destructive', onPress: onConfirm },
    ]);
  };

  const companyItems: MasterItemSummary[] = companies.map((company) => ({
    id: company.id,
    title: company.name,
    lines: [company.address, company.phone || strings.common.noPhoneSaved, company.gst || strings.common.noNotesSaved],
  }));

  const customerItems: MasterItemSummary[] = customers.map((customer) => ({
    id: customer.id,
    title: customer.name,
    lines: [customer.siteName, customer.address, customer.phone || customer.contactPerson || strings.common.noContactSaved],
  }));

  const machineItems: MasterItemSummary[] = machines.map((machine) => ({
    id: machine.id,
    title: machine.name,
    lines: [machine.code, machine.type, machine.registrationNumber || strings.common.noRegistrationSaved],
  }));

  const bankItems: MasterItemSummary[] = banks.map((bank) => ({
    id: bank.id,
    title: bank.bankName,
    lines: [bank.accountHolder, bank.accountNumber, `${bank.ifsc} • ${bank.accountType}`],
  }));

  return (
    <ScreenScrollView>
      <SectionTitle
        eyebrow={strings.masters.eyebrow}
        title={strings.masters.title}
        description={strings.masters.description}
      />

      <Surface>
        <Text style={styles.tipText}>{strings.masters.tip}</Text>

        <MasterManagerSection
          title={strings.masters.companyProfile}
          description={strings.masters.companyDescription}
          items={companyItems}
          fields={companyFields}
          values={companyForm}
          submitLabel={editingCompanyId ? strings.masters.updateCompany : strings.masters.addCompany}
          emptyTitle={strings.masters.nothingSavedYet}
          emptyText={strings.masters.noCompany}
          editLabel={strings.common.edit}
          deleteLabel={strings.common.delete}
          onChange={(key, value) => setCompanyForm((current) => ({ ...current, [key]: value }))}
          onSubmit={() => {
            if (!companyForm.name.trim() || !companyForm.address.trim()) {
              Alert.alert(strings.masters.missingDetailsTitle, strings.masters.companyRequired);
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
          onDelete={(id) => confirmDelete(strings.masters.deleteCompanyMessage, () => deleteCompany(id))}
        />

        <MasterManagerSection
          title={strings.masters.customerProfile}
          description={strings.masters.customerDescription}
          items={customerItems}
          fields={customerFields}
          values={customerForm}
          submitLabel={editingCustomerId ? strings.masters.updateCustomer : strings.masters.addCustomer}
          emptyTitle={strings.masters.nothingSavedYet}
          emptyText={strings.masters.noCustomer}
          editLabel={strings.common.edit}
          deleteLabel={strings.common.delete}
          onChange={(key, value) => setCustomerForm((current) => ({ ...current, [key]: value }))}
          onSubmit={() => {
            if (!customerForm.name.trim() || !customerForm.siteName.trim()) {
              Alert.alert(strings.masters.missingDetailsTitle, strings.masters.customerRequired);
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
          onDelete={(id) => confirmDelete(strings.masters.deleteCustomerMessage, () => deleteCustomer(id))}
        />

        <MasterManagerSection
          title={strings.masters.machineProfile}
          description={strings.masters.machineDescription}
          items={machineItems}
          fields={machineFields}
          values={machineForm}
          submitLabel={editingMachineId ? strings.masters.updateMachine : strings.masters.addMachine}
          emptyTitle={strings.masters.nothingSavedYet}
          emptyText={strings.masters.noMachine}
          editLabel={strings.common.edit}
          deleteLabel={strings.common.delete}
          onChange={(key, value) => setMachineForm((current) => ({ ...current, [key]: value }))}
          onSubmit={() => {
            if (!machineForm.name.trim() || !machineForm.code.trim()) {
              Alert.alert(strings.masters.missingDetailsTitle, strings.masters.machineRequired);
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
          onDelete={(id) => confirmDelete(strings.masters.deleteMachineMessage, () => deleteMachine(id))}
        />

        <MasterManagerSection
          title={strings.masters.bankProfile}
          description={strings.masters.bankDescription}
          items={bankItems}
          fields={bankFields}
          values={bankForm}
          submitLabel={editingBankId ? strings.masters.updateBank : strings.masters.addBank}
          emptyTitle={strings.masters.nothingSavedYet}
          emptyText={strings.masters.noBank}
          editLabel={strings.common.edit}
          deleteLabel={strings.common.delete}
          onChange={(key, value) => setBankForm((current) => ({ ...current, [key]: value }))}
          onSubmit={() => {
            if (!bankForm.bankName.trim() || !bankForm.accountHolder.trim() || !bankForm.accountNumber.trim()) {
              Alert.alert(strings.masters.missingDetailsTitle, strings.masters.bankRequired);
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
          onDelete={(id) => confirmDelete(strings.masters.deleteBankMessage, () => deleteBank(id))}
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

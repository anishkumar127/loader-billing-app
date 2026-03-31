import { getStrings } from '../i18n/translations';
import type { BankProfile, Bill, CompanyProfile, CustomerProfile, Language, MachineProfile } from '../types';
import { formatCurrency, formatDurationLocalized } from './calculations';
import { formatDisplayDate } from './date';

interface BillHtmlInput {
  bill: Bill;
  language: Language;
  company?: CompanyProfile;
  customer?: CustomerProfile;
  machine?: MachineProfile;
  bank?: BankProfile;
}

function escapeHtml(value: string | undefined): string {
  return (value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function buildBillHtml({ bill, language, company, customer, machine, bank }: BillHtmlInput): string {
  const strings = getStrings(language);
  const rowMarkup =
    bill.entries.length === 0
      ? `
        <tr>
          <td colspan="4" class="empty-row">${strings.pdf.noEntries}</td>
        </tr>
      `
      : bill.entries
          .map(
            (entry) => `
              <tr>
                <td>${escapeHtml(formatDisplayDate(entry.date))}</td>
                <td>
                  <strong>${escapeHtml(entry.startTime)} - ${escapeHtml(entry.endTime)}</strong><br />
                  ${strings.pdf.break}: ${entry.breakMinutes} ${strings.pdf.minutes}
                </td>
                <td>${escapeHtml(formatDurationLocalized(entry.totalMinutes, language))}</td>
                <td class="amount-cell">${escapeHtml(formatCurrency(entry.amount))}</td>
              </tr>
            `
          )
          .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            color: #211c17;
            font-family: "Trebuchet MS", "Segoe UI", sans-serif;
            font-size: 11px;
            margin: 0;
          }

          .header {
            align-items: flex-start;
            border-bottom: 2px solid #2b241d;
            display: flex;
            justify-content: space-between;
            padding-bottom: 10px;
          }

          .brand {
            color: #17130f;
            font-size: 24px;
            font-weight: 800;
            letter-spacing: 0.4px;
            margin-bottom: 6px;
            text-transform: uppercase;
          }

          .muted {
            color: #675848;
          }

          .meta-grid {
            display: table;
            margin-top: 12px;
            table-layout: fixed;
            width: 100%;
          }

          .meta-row {
            display: table-row;
          }

          .meta-cell {
            border: 1px solid #2d241d;
            display: table-cell;
            padding: 8px;
            vertical-align: top;
          }

          .section-title {
            color: #7d4a2d;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 0.8px;
            margin-bottom: 4px;
            text-transform: uppercase;
          }

          table {
            border-collapse: collapse;
            margin-top: 14px;
            width: 100%;
          }

          thead {
            display: table-header-group;
          }

          tr {
            page-break-inside: avoid;
          }

          th, td {
            border: 1px solid #2d241d;
            padding: 7px 6px;
            vertical-align: top;
          }

          th {
            background: #ede2cf;
            color: #241d16;
            font-size: 10px;
            text-align: left;
            text-transform: uppercase;
          }

          .amount-cell {
            text-align: right;
            white-space: nowrap;
          }

          .empty-row {
            color: #7d6b58;
            padding: 18px 8px;
            text-align: center;
          }

          .totals {
            margin-left: auto;
            margin-top: 18px;
            width: 44%;
          }

          .totals .label {
            font-weight: 700;
          }

          .totals .highlight {
            background: #f9edd8;
            font-size: 12px;
            font-weight: 800;
          }

          .footer-grid {
            display: table;
            margin-top: 18px;
            table-layout: fixed;
            width: 100%;
          }

          .footer-cell {
            border: 1px solid #2d241d;
            display: table-cell;
            padding: 10px;
            vertical-align: top;
            width: 50%;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">${escapeHtml(company?.name ?? strings.pdf.appName)}</div>
            <div class="muted">${escapeHtml(company?.address ?? strings.pdf.companyAddress)}</div>
            <div class="muted">${escapeHtml(company?.phone ?? '')}</div>
          </div>
          <div>
            <div><strong>${strings.pdf.billNo}</strong> ${escapeHtml(bill.billNumber)}</div>
            <div><strong>${strings.pdf.date}</strong> ${escapeHtml(formatDisplayDate(bill.billDate))}</div>
            <div><strong>${strings.pdf.month}</strong> ${escapeHtml(bill.monthLabel)}</div>
          </div>
        </div>

        <div class="meta-grid">
          <div class="meta-row">
            <div class="meta-cell">
              <div class="section-title">${strings.pdf.to}</div>
              <div><strong>${escapeHtml(customer?.name ?? strings.pdf.customer)}</strong></div>
              <div>${escapeHtml(customer?.siteName ?? '')}</div>
              <div>${escapeHtml(customer?.address ?? '')}</div>
            </div>
            <div class="meta-cell">
              <div class="section-title">${strings.pdf.machineDetails}</div>
              <div><strong>${escapeHtml(machine?.name ?? strings.pdf.machine)}</strong></div>
              <div>${escapeHtml(machine ? `${machine.code} • ${machine.type}` : strings.pdf.codeTypeNotSelected)}</div>
              <div>${strings.pdf.hourlyRate}: ${escapeHtml(formatCurrency(bill.hourlyRate))}</div>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 18%;">${strings.pdf.dateColumn}</th>
              <th style="width: 40%;">${strings.pdf.startEndBreak}</th>
              <th style="width: 22%;">${strings.pdf.totalTime}</th>
              <th style="width: 20%;">${strings.pdf.amount}</th>
            </tr>
          </thead>
          <tbody>
            ${rowMarkup}
          </tbody>
        </table>

        <table class="totals">
          <tr>
            <td class="label">${strings.pdf.workTotal}</td>
            <td class="amount-cell">${escapeHtml(formatCurrency(bill.totals.workTotal))}</td>
          </tr>
          <tr>
            <td class="label">${strings.pdf.dieselDeduction}</td>
            <td class="amount-cell">${escapeHtml(formatCurrency(bill.totals.dieselAmount))}</td>
          </tr>
          <tr>
            <td class="label highlight">${strings.pdf.netPayable}</td>
            <td class="amount-cell highlight">${escapeHtml(formatCurrency(bill.totals.netPayable))}</td>
          </tr>
        </table>

        <div class="footer-grid">
          <div class="footer-cell">
            <div class="section-title">${strings.pdf.diesel}</div>
            <div>${escapeHtml(formatDisplayDate(bill.diesel.fromDate))} - ${escapeHtml(formatDisplayDate(bill.diesel.toDate))}</div>
            <div>${bill.diesel.litres} LTR × ${escapeHtml(formatCurrency(bill.diesel.ratePerLitre))}</div>
            <div><strong>${strings.pdf.totalDeduction}</strong> ${escapeHtml(formatCurrency(bill.totals.dieselAmount))}</div>
          </div>
          <div class="footer-cell">
            <div class="section-title">${strings.pdf.bankDetails}</div>
            <div><strong>${escapeHtml(bank?.bankName ?? strings.pdf.bank)}</strong></div>
            <div>${escapeHtml(bank?.accountHolder ?? '')}</div>
            <div>${strings.pdf.accountShort} ${escapeHtml(bank?.accountNumber ?? '')}</div>
            <div>${strings.pdf.ifsc} ${escapeHtml(bank?.ifsc ?? '')}</div>
            <div>${escapeHtml(bank ? `${bank.branch} • ${bank.accountType}` : '')}</div>
          </div>
        </div>
      </body>
    </html>
  `;
}

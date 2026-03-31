# Loader Billing App

Offline Expo + React Native app for construction-site loader billing.

This app is made for monthly machine record keeping where the operator or owner enters:

- daily working date
- start time and end time
- break minutes
- hourly rate
- diesel litres and diesel rate

The app automatically calculates working duration, row amount, diesel deduction, and final net payable amount. It also generates an A4 invoice-style PDF that can be previewed and shared from the phone.

## Main Features

- Offline-first local storage
- Expo Router based navigation
- Monthly bill creation
- Daily work entry management
- Dynamic hourly rate calculation
- Diesel deduction calculation
- Saved master profiles for:
  - company
  - customer / site
  - machine
  - bank details
- A4 PDF preview and share flow
- TypeScript codebase

## Billing Logic

- Work duration = `end time - start time - break minutes`
- Row amount = `worked minutes / 60 × hourly rate`
- Diesel amount = `diesel litres × diesel rate`
- Net payable = `work total - diesel deduction`

Overnight shifts are not supported in the current version.

## Tech Stack

- Expo SDK 55
- React Native
- TypeScript
- Expo Router
- AsyncStorage
- Expo Print
- Expo Sharing

## Getting Started

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npx expo start
```

Run on Android:

```bash
npm run android
```

Run tests:

```bash
npm test
```

Type check:

```bash
npx tsc --noEmit
```

## Project Structure

```text
app/
  index.tsx                    Dashboard
  masters.tsx                  Master data management
  bills/[billId].tsx           Bill editor
  bills/[billId]/entry.tsx     Work entry form
  bills/[billId]/preview.tsx   PDF preview screen

src/
  components/                  Reusable UI components
  store/                       Local app state and persistence
  utils/                       Billing logic, dates, PDF builder
  types.ts                     Shared TypeScript types
```

## Use Case

This app is useful for loader / mitti shifting / construction machine work where monthly bills are prepared from day-by-day running records.

## Status

Working Expo TypeScript app with local persistence, calculations, PDF export, and unit-tested billing logic.

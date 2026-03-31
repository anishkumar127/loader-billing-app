import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { getStrings } from '../src/i18n/translations';
import { AppDataProvider } from '../src/store/app-store';
import { useAppData } from '../src/store/app-store';

function RootNavigator() {
  const {
    settings: { language },
  } = useAppData();
  const strings = getStrings(language);

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#14211d',
        },
        headerTintColor: '#f7f2e8',
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: '#f4efe6',
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: strings.nav.dashboard }} />
      <Stack.Screen name="masters" options={{ title: strings.nav.masters }} />
      <Stack.Screen name="bills/[billId]" options={{ title: strings.nav.editBill }} />
      <Stack.Screen name="bills/[billId]/entry" options={{ title: strings.nav.workEntry }} />
      <Stack.Screen name="bills/[billId]/preview" options={{ title: strings.nav.invoicePreview }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppDataProvider>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </SafeAreaProvider>
    </AppDataProvider>
  );
}

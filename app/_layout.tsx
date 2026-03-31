import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppDataProvider } from '../src/store/app-store';

export default function RootLayout() {
  return (
    <AppDataProvider>
      <SafeAreaProvider>
        <StatusBar style="dark" />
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
          <Stack.Screen name="index" options={{ title: 'Loader Billing' }} />
          <Stack.Screen name="masters" options={{ title: 'Masters' }} />
          <Stack.Screen name="bills/[billId]" options={{ title: 'Edit Bill' }} />
          <Stack.Screen name="bills/[billId]/entry" options={{ title: 'Work Entry' }} />
          <Stack.Screen name="bills/[billId]/preview" options={{ title: 'Invoice Preview' }} />
        </Stack>
      </SafeAreaProvider>
    </AppDataProvider>
  );
}

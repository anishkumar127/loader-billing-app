import { useRouter } from 'expo-router';
import { Text } from 'react-native';

import { ActionButton, ScreenScrollView, Surface } from '../src/components/common';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <ScreenScrollView>
      <Surface>
        <Text style={{ color: '#2b2219', fontSize: 24, fontWeight: '800', marginBottom: 10 }}>Screen not found</Text>
        <Text style={{ color: '#6f614e', fontSize: 15, lineHeight: 22, marginBottom: 18 }}>
          This route does not exist in the loader billing app. Use the button below to return to the dashboard.
        </Text>
        <ActionButton label="Back to Dashboard" onPress={() => router.replace('/')} />
      </Surface>
    </ScreenScrollView>
  );
}

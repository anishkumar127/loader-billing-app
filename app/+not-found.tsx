import { useRouter } from 'expo-router';
import { Text } from 'react-native';

import { ActionButton, ScreenScrollView, Surface } from '../src/components/common';
import { getStrings } from '../src/i18n/translations';
import { useAppData } from '../src/store/app-store';

export default function NotFoundScreen() {
  const router = useRouter();
  const {
    settings: { language },
  } = useAppData();
  const strings = getStrings(language);

  return (
    <ScreenScrollView>
      <Surface>
        <Text style={{ color: '#2b2219', fontSize: 24, fontWeight: '800', marginBottom: 10 }}>{strings.notFound.title}</Text>
        <Text style={{ color: '#6f614e', fontSize: 15, lineHeight: 22, marginBottom: 18 }}>
          {strings.notFound.description}
        </Text>
        <ActionButton label={strings.common.backToDashboard} onPress={() => router.replace('/')} />
      </Surface>
    </ScreenScrollView>
  );
}

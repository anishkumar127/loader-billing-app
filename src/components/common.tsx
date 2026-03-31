import type { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';

interface ScreenScrollViewProps {
  children: ReactNode;
}

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
}

interface LabeledInputProps extends TextInputProps {
  label: string;
  helperText?: string;
}

export function ScreenScrollView({ children }: ScreenScrollViewProps) {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Surface({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

export function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionDescription}>{description}</Text>
    </View>
  );
}

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: ActionButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'ghost' && styles.buttonGhost,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      <Text
        style={[
          styles.buttonLabel,
          variant === 'secondary' && styles.buttonSecondaryLabel,
          variant === 'ghost' && styles.buttonGhostLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function LabeledInput({ label, helperText, multiline = false, ...props }: LabeledInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor="#aa9576"
        style={[styles.input, multiline && styles.inputMultiline]}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...props}
      />
      {helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
}

export function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: 'green' | 'sand' | 'rust';
}) {
  return (
    <View
      style={[
        styles.statCard,
        tone === 'green' && styles.statCardGreen,
        tone === 'sand' && styles.statCardSand,
        tone === 'rust' && styles.statCardRust,
      ]}
    >
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

export function SelectionCard({
  title,
  subtitle,
  selected,
  onPress,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.selectionCard, selected && styles.selectionCardActive, pressed && styles.cardPressed]}>
      <Text style={[styles.selectionTitle, selected && styles.selectionTitleActive]}>{title}</Text>
      <Text style={[styles.selectionSubtitle, selected && styles.selectionSubtitleActive]}>{subtitle}</Text>
    </Pressable>
  );
}

export function KeyValueRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.keyValueRow, highlight && styles.keyValueHighlight]}>
      <Text style={styles.keyValueLabel}>{label}</Text>
      <Text style={[styles.keyValueValue, highlight && styles.keyValueValueHighlight]}>{value}</Text>
    </View>
  );
}

export function EmptyCard({ title, description }: { title: string; description: string }) {
  return (
    <Surface>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
    </Surface>
  );
}

export function ValidationModal({
  visible,
  title,
  description,
  items,
  primaryLabel,
  onPrimaryPress,
  secondaryLabel,
  onSecondaryPress,
  closeLabel = 'Close',
  onClose,
}: {
  visible: boolean;
  title: string;
  description: string;
  items: string[];
  primaryLabel: string;
  onPrimaryPress: () => void;
  secondaryLabel?: string;
  onSecondaryPress?: () => void;
  closeLabel?: string;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalBadge}>
            <Text style={styles.modalBadgeText}>!</Text>
          </View>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalDescription}>{description}</Text>

          <View style={styles.modalList}>
            {items.map((item, index) => (
              <View key={`${item}-${index}`} style={styles.modalListRow}>
                <View style={styles.modalBullet} />
                <Text style={styles.modalListText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.modalActions}>
            <ActionButton label={primaryLabel} onPress={onPrimaryPress} />
            {secondaryLabel && onSecondaryPress ? (
              <ActionButton label={secondaryLabel} onPress={onSecondaryPress} variant="secondary" />
            ) : null}
            <ActionButton label={closeLabel} onPress={onClose} variant="ghost" />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: '#f4efe6',
    flex: 1,
  },
  screenContent: {
    padding: 18,
    paddingBottom: 42,
  },
  surface: {
    backgroundColor: '#fff7ea',
    borderRadius: 28,
    marginBottom: 16,
    padding: 18,
  },
  sectionHeader: {
    marginBottom: 18,
  },
  eyebrow: {
    color: '#af5c34',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: '#171511',
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 32,
  },
  sectionDescription: {
    color: '#6e624f',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  button: {
    alignItems: 'center',
    backgroundColor: '#ba6237',
    borderRadius: 18,
    justifyContent: 'center',
    minHeight: 48,
    minWidth: 132,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  buttonSecondary: {
    backgroundColor: '#ede1cb',
  },
  buttonGhost: {
    backgroundColor: '#f7efe2',
    borderColor: '#d8c5a1',
    borderWidth: 1,
  },
  buttonPressed: {
    opacity: 0.88,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonLabel: {
    color: '#fff6ec',
    fontSize: 14,
    fontWeight: '700',
  },
  buttonSecondaryLabel: {
    color: '#3b2d1f',
  },
  buttonGhostLabel: {
    color: '#8c4b30',
  },
  fieldWrap: {
    marginBottom: 14,
  },
  fieldLabel: {
    color: '#463628',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fffdf8',
    borderColor: '#deceb0',
    borderRadius: 18,
    borderWidth: 1,
    color: '#241d16',
    fontSize: 15,
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputMultiline: {
    minHeight: 92,
  },
  helperText: {
    color: '#85735c',
    fontSize: 12,
    marginTop: 6,
  },
  statCard: {
    borderRadius: 22,
    flex: 1,
    minWidth: 110,
    padding: 16,
  },
  statCardGreen: {
    backgroundColor: '#dcead7',
  },
  statCardSand: {
    backgroundColor: '#efe1c6',
  },
  statCardRust: {
    backgroundColor: '#f5ddd0',
  },
  statLabel: {
    color: '#5c4e40',
    fontSize: 13,
    marginBottom: 8,
  },
  statValue: {
    color: '#1e1914',
    fontSize: 20,
    fontWeight: '800',
  },
  selectionCard: {
    backgroundColor: '#fffdf9',
    borderColor: '#dbc7a4',
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },
  selectionCardActive: {
    backgroundColor: '#1f2a25',
    borderColor: '#1f2a25',
  },
  selectionTitle: {
    color: '#241c14',
    fontSize: 15,
    fontWeight: '700',
  },
  selectionTitleActive: {
    color: '#f5ead4',
  },
  selectionSubtitle: {
    color: '#7a6a55',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  selectionSubtitleActive: {
    color: '#d7ccb6',
  },
  cardPressed: {
    opacity: 0.9,
  },
  keyValueRow: {
    borderBottomColor: '#eadfcb',
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
  },
  keyValueHighlight: {
    backgroundColor: '#f8ebd5',
    borderRadius: 14,
    borderBottomWidth: 0,
    marginTop: 8,
    paddingHorizontal: 10,
  },
  keyValueLabel: {
    color: '#6f604d',
    flex: 1,
    fontSize: 14,
  },
  keyValueValue: {
    color: '#221c15',
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
  },
  keyValueValueHighlight: {
    color: '#b55e34',
  },
  emptyTitle: {
    color: '#1f1913',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyDescription: {
    color: '#756653',
    fontSize: 14,
    lineHeight: 21,
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(18, 12, 8, 0.55)',
    flex: 1,
    justifyContent: 'center',
    padding: 22,
  },
  modalCard: {
    backgroundColor: '#fff9ef',
    borderColor: '#ecd7b2',
    borderRadius: 30,
    borderWidth: 1,
    maxWidth: 420,
    padding: 22,
    width: '100%',
  },
  modalBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#f7dfd2',
    borderRadius: 16,
    height: 42,
    justifyContent: 'center',
    marginBottom: 14,
    width: 42,
  },
  modalBadgeText: {
    color: '#b05833',
    fontSize: 24,
    fontWeight: '800',
  },
  modalTitle: {
    color: '#1c1712',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 28,
  },
  modalDescription: {
    color: '#6e614f',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  modalList: {
    backgroundColor: '#fffdf8',
    borderColor: '#ead8b8',
    borderRadius: 22,
    borderWidth: 1,
    marginTop: 18,
    padding: 14,
  },
  modalListRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  modalBullet: {
    backgroundColor: '#ba6237',
    borderRadius: 4,
    height: 8,
    marginTop: 6,
    width: 8,
  },
  modalListText: {
    color: '#3f3328',
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  modalActions: {
    gap: 10,
    marginTop: 18,
  },
});

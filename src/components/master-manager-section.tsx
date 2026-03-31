import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton, EmptyCard, LabeledInput } from './common';

export interface MasterFieldConfig {
  key: string;
  label: string;
  placeholder: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'number-pad' | 'phone-pad' | 'numeric' | 'email-address';
}

export interface MasterItemSummary {
  id: string;
  title: string;
  lines: string[];
}

interface MasterManagerSectionProps {
  title: string;
  description: string;
  items: MasterItemSummary[];
  fields: MasterFieldConfig[];
  values: Record<string, string>;
  submitLabel: string;
  emptyTitle?: string;
  emptyText: string;
  editLabel?: string;
  deleteLabel?: string;
  onChange: (key: string, value: string) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function MasterManagerSection({
  title,
  description,
  items,
  fields,
  values,
  submitLabel,
  emptyTitle = 'Nothing saved yet',
  emptyText,
  editLabel = 'Edit',
  deleteLabel = 'Delete',
  onChange,
  onSubmit,
  onCancel,
  onEdit,
  onDelete,
}: MasterManagerSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>

      {items.length === 0 ? (
        <EmptyCard title={emptyTitle} description={emptyText} />
      ) : (
        items.map((item) => (
          <View key={item.id} style={styles.itemCard}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            {item.lines.map((line, index) => (
              <Text key={`${item.id}-${index}`} style={styles.itemLine}>
                {line}
              </Text>
            ))}

            <View style={styles.actions}>
              <Pressable onPress={() => onEdit(item.id)}>
                <Text style={styles.editAction}>{editLabel}</Text>
              </Pressable>
              <Pressable onPress={() => onDelete(item.id)}>
                <Text style={styles.deleteAction}>{deleteLabel}</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}

      <View style={styles.formWrap}>
        {fields.map((field) => (
          <LabeledInput
            key={field.key}
            label={field.label}
            value={values[field.key] ?? ''}
            onChangeText={(value) => onChange(field.key, value)}
            placeholder={field.placeholder}
            multiline={field.multiline}
            keyboardType={field.keyboardType}
          />
        ))}

        <View style={styles.formActions}>
          <ActionButton label={submitLabel} onPress={onSubmit} />
          {onCancel ? <ActionButton label="Cancel Edit" onPress={onCancel} variant="ghost" /> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 18,
  },
  title: {
    color: '#1d1812',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  description: {
    color: '#72644f',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  itemCard: {
    backgroundColor: '#fffdfa',
    borderColor: '#e4d3b3',
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    padding: 14,
  },
  itemTitle: {
    color: '#261f18',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  itemLine: {
    color: '#776857',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  editAction: {
    color: '#8a5235',
    fontSize: 13,
    fontWeight: '700',
  },
  deleteAction: {
    color: '#aa3e2e',
    fontSize: 13,
    fontWeight: '700',
  },
  formWrap: {
    marginTop: 8,
  },
  formActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});

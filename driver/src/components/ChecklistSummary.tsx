import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ChecklistEntry } from '../types';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

interface Props {
  items: ChecklistEntry[];
}

const ChecklistSummary: React.FC<Props> = ({ items }) => {
  const done = items.filter((i) => i.checked).length;
  const complete = items.length > 0 && done === items.length;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Safety Checklist ({done}/{items.length})
        </Text>
        <View style={[styles.badge, !complete && styles.badgePending]}>
          <Text style={[styles.badgeText, !complete && styles.badgeTextPending]}>
            {complete ? 'Completed' : 'Incomplete'}
          </Text>
        </View>
      </View>
      {items.map((item) => (
        <View key={item.key} style={styles.row}>
          <Ionicons
            name={item.checked ? 'checkmark-circle' : 'ellipse-outline'}
            size={rs(20)}
            color={item.checked ? colors.success : colors.textSecondary}
          />
          <Text style={styles.rowText}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: colors.highlight, borderRadius: radius.card, padding: spacing.lg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  title: { fontSize: font.value, fontWeight: '700', color: colors.primary },
  badge: {
    backgroundColor: colors.successBg,
    borderColor: colors.successBorder,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 3,
  },
  badgePending: { backgroundColor: colors.pendingBg, borderColor: colors.pendingBorder },
  badgeText: { color: colors.success, fontSize: font.label, fontWeight: '600' },
  badgeTextPending: { color: colors.pendingText },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: spacing.sm },
  rowText: { fontSize: font.body, color: colors.textPrimary },
});

export default ChecklistSummary;

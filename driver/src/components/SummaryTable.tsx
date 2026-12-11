import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { font, radius, rs, spacing } from '../theme/spacing';

export interface SummaryRow {
  label: string;
  value: string;
  sub?: string;
  /** "amount" renders the value large and navy */
  emphasis?: 'amount';
}

interface Props {
  rows: SummaryRow[];
}

const SummaryTable: React.FC<Props> = ({ rows }) => (
  <View style={styles.table}>
    {rows.map((row, i) => (
      <View key={row.label} style={[styles.row, i < rows.length - 1 && styles.divider]}>
        <Text style={styles.label}>{row.label}</Text>
        <View style={styles.valueCol}>
          <Text style={[styles.value, row.emphasis === 'amount' && styles.amount]}>{row.value}</Text>
          {row.sub ? <Text style={styles.sub}>{row.sub}</Text> : null}
        </View>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  table: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.white,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  label: { width: rs(100), fontSize: font.body, color: colors.textSecondary },
  valueCol: { flex: 1 },
  value: { fontSize: font.body, fontWeight: '700', color: colors.textPrimary },
  amount: { fontSize: rs(22), color: colors.primary },
  sub: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
});

export default SummaryTable;

import React from 'react';
import { IoniconName } from '../types';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../theme/colors';
import { font, rs, spacing } from '../theme/spacing';

interface Props {
  icon: IoniconName;
  label: string;
  value: string;
  subValue?: string;
  right?: React.ReactNode;
  showDivider?: boolean;
}

const DetailRow: React.FC<Props> = ({ icon, label, value, subValue, right, showDivider = true }) => (
  <View style={[styles.row, showDivider && styles.divider]}>
    <View style={styles.iconWrap}>
      <Ionicons name={icon} size={rs(20)} color={colors.primary} />
    </View>
    <View style={styles.content}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {subValue ? <Text style={styles.sub}>{subValue}</Text> : null}
    </View>
    {right}
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  iconWrap: { width: rs(34) },
  content: { flex: 1 },
  label: { fontSize: font.label, color: colors.textSecondary },
  value: { fontSize: font.value, fontWeight: '600', color: colors.textPrimary, marginTop: 2 },
  sub: { fontSize: font.body, color: colors.textSecondary, marginTop: 1 },
});

export default React.memo(DetailRow);

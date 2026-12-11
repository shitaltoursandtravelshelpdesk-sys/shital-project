import React from 'react';
import { MciName } from '../types';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { colors } from '../theme/colors';
import { font, rs, spacing } from '../theme/spacing';

interface Props {
  icon: MciName;
  title: string;
  subtitle: string;
  checked: boolean;
  onToggle: () => void;
  /** Number of photos if a problem was reported for this item. */
  problemPhotos?: number;
  onReportProblem?: () => void;
}

const ChecklistItem: React.FC<Props> = ({ icon, title, subtitle, checked, onToggle, problemPhotos, onReportProblem }) => (
  <TouchableOpacity
    style={styles.row}
    activeOpacity={0.7}
    onPress={onToggle}
    accessibilityRole="checkbox"
    accessibilityState={{ checked }}
  >
    <View style={styles.iconCircle}>
      <MaterialCommunityIcons name={icon} size={rs(22)} color={colors.primary} />
    </View>
    <View style={styles.content}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {problemPhotos !== undefined ? (
        <Text style={styles.problem}>
          Problem reported · {problemPhotos} photo{problemPhotos === 1 ? '' : 's'}
        </Text>
      ) : (
        onReportProblem && (
          <TouchableOpacity onPress={onReportProblem} hitSlop={8} style={styles.reportBtn}>
            <MaterialCommunityIcons name="camera-outline" size={rs(16)} color={colors.dangerRed} />
            <Text style={styles.reportText}>Report problem</Text>
          </TouchableOpacity>
        )
      )}
    </View>
    {problemPhotos !== undefined ? (
      <MaterialCommunityIcons name="alert-circle" size={rs(26)} color={colors.dangerRed} />
    ) : (
      <MaterialCommunityIcons
        name={checked ? 'checkbox-marked' : 'checkbox-blank-outline'}
        size={rs(26)}
        color={checked ? colors.primary : colors.textSecondary}
      />
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  iconCircle: {
    width: rs(44),
    height: rs(44),
    borderRadius: rs(22),
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  content: { flex: 1 },
  title: { fontSize: font.value, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: font.label, color: colors.textSecondary, marginTop: 2 },
  reportBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.xs, alignSelf: 'flex-start' },
  reportText: { fontSize: font.label, color: colors.dangerRed, fontWeight: '600' },
  problem: { fontSize: font.label, color: colors.dangerRed, fontWeight: '700', marginTop: spacing.xs },
});

export default ChecklistItem;

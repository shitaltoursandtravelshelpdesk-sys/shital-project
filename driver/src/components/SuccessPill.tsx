import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { IoniconName } from '../types';
import { colors } from '../theme/colors';
import { font, radius, spacing } from '../theme/spacing';

interface Props {
  label: string;
  icon?: IoniconName;
  size?: 'sm' | 'md';
}

const SuccessPill: React.FC<Props> = ({ label, icon = 'checkmark-circle', size = 'md' }) => (
  <View style={[styles.pill, size === 'sm' && styles.pillSm]}>
    <Ionicons name={icon} size={size === 'sm' ? 14 : 18} color={colors.success} />
    <Text style={[styles.text, size === 'sm' && styles.textSm]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    backgroundColor: colors.successBg,
    borderColor: colors.successBorder,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  pillSm: { alignSelf: 'flex-start', paddingHorizontal: spacing.md, paddingVertical: 5 },
  text: { color: colors.success, fontSize: font.body, fontWeight: '600' },
  textSm: { fontSize: font.label },
});

export default SuccessPill;

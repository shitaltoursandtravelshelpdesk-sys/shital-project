import React from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { IoniconName } from '../types';
import { colors } from '../theme/colors';
import { font, radius, rs } from '../theme/spacing';

interface Props {
  title: string;
  onPress: () => void;
  icon?: IoniconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

const SecondaryButton: React.FC<Props> = ({ title, onPress, icon, loading, disabled, style }) => (
  <TouchableOpacity
    activeOpacity={0.75}
    onPress={onPress}
    disabled={disabled || loading}
    accessibilityRole="button"
    accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
    style={[styles.button, (disabled || loading) && styles.dimmed, style]}
  >
    {loading ? (
      <ActivityIndicator size="small" color={colors.primary} />
    ) : (
      icon && <Ionicons name={icon} size={rs(18)} color={colors.primary} />
    )}
    <Text style={styles.text}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    height: rs(48),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.secondaryBg,
    borderColor: colors.secondaryBorder,
    borderWidth: 1,
    borderRadius: radius.button,
    paddingHorizontal: 12,
  },
  dimmed: { opacity: 0.7 },
  text: { color: colors.primary, fontSize: font.body, fontWeight: '700' },
});

export default SecondaryButton;

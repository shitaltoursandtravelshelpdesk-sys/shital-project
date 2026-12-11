import React from 'react';
import { IoniconName } from '../types';
import { StyleProp, StyleSheet, Text, TouchableOpacity, View, ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../theme/colors';
import GradientFill from './GradientFill';
import { font, radius, rs } from '../theme/spacing';

type Variant = 'primary' | 'outline' | 'success';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  rightIcon?: IoniconName;
  leftIcon?: IoniconName;
  style?: StyleProp<ViewStyle>;
}

const PrimaryButton: React.FC<Props> = ({
  title,
  onPress,
  variant = 'primary',
  disabled,
  rightIcon,
  leftIcon,
  style,
}) => {
  const textStyle = disabled ? styles.textDisabled : variant === 'outline' ? styles.textOutline : styles.textLight;
  const iconColor = disabled ? colors.disabledText : variant === 'outline' ? colors.primary : colors.white;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={[styles.base, styles[variant], disabled && styles.disabled, style]}
    >
      {variant === 'primary' && !disabled ? <GradientFill radius={radius.button} /> : null}
      <View style={styles.inner}>
        {leftIcon ? <Ionicons name={leftIcon} size={18} color={iconColor} /> : null}
        <Text style={[styles.text, textStyle]}>{title}</Text>
        {rightIcon ? <Ionicons name={rightIcon} size={18} color={iconColor} /> : null}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    height: rs(50),
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  primary: { backgroundColor: colors.primary },
  success: { backgroundColor: colors.online },
  outline: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.primary },
  disabled: { backgroundColor: colors.disabledBg, borderColor: colors.disabledBg },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { fontSize: font.value, fontWeight: '700' },
  textLight: { color: colors.white },
  textOutline: { color: colors.primary },
  textDisabled: { color: colors.disabledText },
});

export default React.memo(PrimaryButton);

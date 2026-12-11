import { Dimensions, Platform } from 'react-native';
import { colors } from './colors';

const { width } = Dimensions.get('window');
// Scale relative to a 375pt-wide reference phone, clamped so large phones don't blow up.
const scale = Math.min(Math.max(width / 375, 0.9), 1.15);
export const rs = (size: number): number => Math.round(size * scale);

export const spacing = {
  xs: rs(4),
  sm: rs(8),
  md: rs(12),
  lg: rs(16),
  xl: rs(20),
  xxl: rs(24),
  screen: rs(20),
} as const;

export const radius = {
  card: 12,
  button: 10,
  input: 10,
  pill: 999,
} as const;

export const font = {
  title: rs(23),
  heading: rs(18),
  value: rs(15.5),
  body: rs(14),
  label: rs(12),
  small: rs(11),
} as const;

export const shadow = Platform.select({
  ios: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  default: { elevation: 3 },
});

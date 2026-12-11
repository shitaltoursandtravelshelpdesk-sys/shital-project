import React, { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { gradients } from '../theme/colors';

interface Props {
  variant?: 'hero' | 'footer';
  /** Rounded corners to match the parent. */
  radius?: number;
}

/** Absolute-fill brand gradient; place it as the first child of a view with overflow hidden. */
const GradientFill: React.FC<Props> = ({ variant = 'hero', radius = 0 }) => {
  const id = 'g' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const c = variant === 'hero' ? gradients.hero : gradients.footer;
  const s = variant === 'hero' ? gradients.heroStops : gradients.footerStops;
  // footer gradient is 115deg: slightly diagonal
  const end = variant === 'hero' ? { x2: '1', y2: '0' } : { x2: '1', y2: '0.45' };
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" {...end}>
          {c.map((col, i) => (
            <Stop key={col} offset={s[i]} stopColor={col} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" rx={radius} ry={radius} fill={`url(#${id})`} />
    </Svg>
  );
};

export default GradientFill;
